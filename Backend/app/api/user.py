from fastapi import APIRouter, UploadFile, File, Depends
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi import Request, Response
from fastapi.concurrency import run_in_threadpool
from app.db.dependencies import get_chroma_collection
from app.services.embeddings import get_embedding
from app.services.pdf_to_text import extract_file_text_from_bytes
from app.services.gemini_service import generate_gemini_stream, is_rate_limit_error

import json
import uuid

router = APIRouter(prefix="/user", tags=["Chat"])

ALLOWED_ORIGINS = {
    "https://aura-talk-ai.vercel.app",
    "http://localhost:5173",
}

def build_cors_headers(request: Request):
    origin = request.headers.get("origin")
    if origin in ALLOWED_ORIGINS:
        return {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "GET,POST,OPTIONS,DELETE",
            "Access-Control-Allow-Headers": "Authorization,Content-Type",
        }
    return {}

@router.options("/upload-file")
async def upload_file_options(request: Request):
    return Response(status_code=204, headers=build_cors_headers(request))


# =========================================================
# 📂 Upload File (In-Memory — No Disk Storage)
# =========================================================
@router.post("/upload-file")
async def upload_file(
    request: Request,
    file: UploadFile = File(...),
    collection=Depends(get_chroma_collection)
):
    try:
        print(f"📂 Uploading file: {file.filename}")

        # Read file into memory (no disk write)
        file_bytes = await file.read()
        print(f"💾 Read {len(file_bytes)} bytes into memory")

        chunks = await run_in_threadpool(
            extract_file_text_from_bytes, file_bytes, file.filename
        )
        print(f"📄 Extracted {len(chunks) if chunks else 0} chunks")

        if not chunks:
            return JSONResponse(
                {"message": "❌ No readable content found in file"},
                status_code=400,
                headers=build_cors_headers(request),
            )

        print(f"🔢 Generating embeddings for {len(chunks)} chunks...")
        embeddings = await run_in_threadpool(get_embedding, chunks)

        # Validate embeddings - reject empty ones
        valid_pairs = [(c, e) for c, e in zip(chunks, embeddings) if e and len(e) > 0]
        if not valid_pairs:
            print("❌ All embeddings failed!")
            return JSONResponse(
                {"message": "❌ Failed to generate embeddings. Check API key."},
                status_code=500,
                headers=build_cors_headers(request),
            )

        valid_chunks, valid_embeddings = zip(*valid_pairs)
        print(f"✅ Got {len(valid_chunks)} valid embeddings (out of {len(chunks)})")

        ids = [str(uuid.uuid4()) for _ in valid_chunks]
        print(f"📤 Storing {len(ids)} documents in ChromaDB...")

        await run_in_threadpool(
            collection.add,
            ids=ids,
            documents=list(valid_chunks),
            embeddings=list(valid_embeddings),
            metadatas=[{"source": file.filename} for _ in valid_chunks]
        )

        print(f"✅ Successfully stored {len(ids)} chunks in ChromaDB!")

        return JSONResponse(
            {"message": f"✅ File indexed successfully ({len(ids)} chunks stored)"},
            headers=build_cors_headers(request),
        )

    except Exception as e:
        import traceback
        print(f"❌ upload_file error: {traceback.format_exc()}")
        return JSONResponse(
            {"detail": f"Upload failed: {str(e)}"},
            status_code=500,
            headers=build_cors_headers(request),
        )

    finally:
        await file.close()


# =========================================================
# 💬 Hybrid Search (Vector + Keyword Boost + Gemini)
# =========================================================
@router.get("/stream-chat")
async def stream_chat(
    request: Request,
    search: str,
    collection=Depends(get_chroma_collection)
):

    async def response_generator():
        try:
            print("🔎 Searching database...")

            query = search.strip().lower()
            if not query:
                yield "data: ❌ Please enter a valid query.\n\n"
                return

            # ======================================
            # 🔥 STEP 1: Vector Search
            # ======================================

            query_embedding = await run_in_threadpool(
                get_embedding, query
            )

            docs = []
            distances = []

            try:
                results = await run_in_threadpool(
                    collection.query,
                    query_embeddings=[query_embedding],
                    n_results=10,
                    include=["documents", "distances"]
                )
                
                if results and results.get("documents") and results["documents"][0]:
                    docs = results["documents"][0]
                    distances = results["distances"][0]
            except Exception as e:
                # If collection is completely empty, it might raise an exception
                pass

            if not docs:
                print("🤖 No data found. Asking Gemini...")
                try:
                    async for chunk in gemini_fallback(query, collection):
                        yield f"data: {json.dumps(chunk)}\n\n"
                except Exception as ge:
                    if is_rate_limit_error(ge):
                        yield f"data: {json.dumps('⚠️ **API limit reached.** No data found in database and Gemini quota exceeded. Please try again later.')}\n\n"
                    else:
                        yield f"data: {json.dumps(f'⚠ Error: {str(ge)}')}\n\n"
                return

            paired = list(zip(docs, distances))
            paired.sort(key=lambda x: x[1])

            best_doc, best_distance = paired[0]

            # In Chroma, L2 distance (d) on normalized vectors maps to Cosine Similarity = 1 - (d / 2)
            cosine_similarity = round(max(0.0, 1.0 - (best_distance / 2.0)), 3)

            print(f"📊 Debug Similarity: {cosine_similarity}")

            MIN_SIMILARITY = 0.35   # Lowered threshold to return DB results more readily

            # Combine top 3 most relevant documents together as our synthesis context pool
            # So if a user asks "Who is Savan", multiple chunks containing pieces of info about Savan are joined.
            top_contexts = [doc for doc in docs[:3]]
            aggregated_context = "\n\n---\n\n".join(top_contexts)

            # ======================================
            # 🔥 STEP 2: Keyword Boost
            # ======================================
            # If a user types a single word like "savan", vector similarity might be low due to short length.
            # We can scan the top retrieved docs for an exact string match.
            exact_match_doc = None
            if len(query) >= 4:  # Avoid matching common words like 'is' or 'the' blindly
                for doc, dist in paired:
                    if query in doc.lower():
                        exact_match_doc = doc
                        break

            if exact_match_doc:
                print(f"✅ Found exact keyword match in database!")
                yield f"data: {json.dumps('**[Source: Database]** ' + exact_match_doc)}\n\n"
                return

            if cosine_similarity >= MIN_SIMILARITY:
                print(f"✅ Found exact context in database (Confidence: {cosine_similarity}). Streaming raw...")
                yield f"data: {json.dumps(f'**[Source: Database (Confidence: {cosine_similarity:.2f})]** ' + best_doc)}\n\n"
                return

            # ======================================
            # 🔥 STEP 3: Gemini RAG Fallback
            # ======================================

            print(f"🤖 Calling Gemini RAG Generator...")

            # Pass the aggregated best retrieved documents to Gemini as context
            try:
                async for chunk in gemini_fallback(query, collection, context=aggregated_context):
                    yield f"data: {json.dumps(chunk)}\n\n"
            except Exception as gemini_err:
                if is_rate_limit_error(gemini_err):
                    # Gemini rate limited — fall back to best DB result instead of error
                    print("⚠️ Gemini rate limited. Returning best DB result instead.")
                    yield f"data: {json.dumps(f'**[Source: Database (Confidence: {cosine_similarity:.2f})]** ' + aggregated_context)}\n\n"
                else:
                    yield f"data: {json.dumps(f'⚠ Error: {str(gemini_err)}')}\n\n"

        except Exception as e:
            yield f"data: {json.dumps(f'⚠ Error: {str(e)}')}\n\n"

    return StreamingResponse(
        response_generator(),
        media_type="text/event-stream",
        headers=build_cors_headers(request),
    )


# =========================================================
# 🔥 Gemini Fallback + Auto Store (No Duplicates)
# =========================================================
async def gemini_fallback(query: str, collection, context: str = ""):

    full_answer = ""
    
    yield f"data: {json.dumps('**[Source: Gemini]** ')}\n\n"
    
    # Prompt engineering to augment Gemini with retrieved context
    prompt = query
    if context:
        prompt = (
            "You are an intelligent, helpful AI Chatbot responding to a user.\n"
            "Below is some relevant context extracted from our database. You must use this context to answer the user's query perfectly and synthesize the information if there are multiple parts.\n"
            "If the context contains the answer, build a beautiful, readable, formatted answer out of it.\n"
            "If the context is completely unrelated to the user's question, strictly ignore the context and answer naturally using your own AI knowledge.\n\n"
            "DATABASE CONTEXT:\n"
            f'"""\n{context}\n"""\n\n'
            f"User Question: {query}"
        )

    async for chunk in generate_gemini_stream(prompt):
        full_answer += chunk
        # If rate limit hit, replace entire answer with clean message
        if "RATE_LIMIT_EXCEEDED" in full_answer:
            yield "\n\n⚠️ **API limit reached.** The Gemini API free-tier quota has been exceeded. Please try again later."
            print("⚠️ Gemini rate limit exceeded, skipping storage.")
            return
        yield chunk

    if not full_answer or len(full_answer) < 20:
        return

    # Do not store if Gemini returned an error
    if "⚠ Gemini failed:" in full_answer:
        print("Gemini API error detected, skipping storage.")
        return

    # 🔎 Check duplicate before storing via deterministic metadata match
    try:
        existing = await run_in_threadpool(
            collection.get,
            where={"question": query},
            limit=1
        )
        if existing and existing.get("ids"):
            print("Duplicate answer found based on exact question metadata. Skipping storage.")
            return
    except Exception:
        pass

    embedding = await run_in_threadpool(
        get_embedding, full_answer
    )

    await run_in_threadpool(
        collection.add,
        ids=[str(uuid.uuid4())],
        documents=[full_answer],
        embeddings=[embedding],
        metadatas=[{
            "source": "gemini",
            "auto_generated": True,
            "question": query
        }]
    )

    print("📚 Learned new information and stored in database.")


# =========================================================
# 🔍 View All Data
# =========================================================
@router.get("/get-data")
async def get_data(request: Request, collection=Depends(get_chroma_collection)):
    data = await run_in_threadpool(
        collection.get,
        include=["documents", "metadatas"]
    )
    return JSONResponse(data, headers=build_cors_headers(request))


# =========================================================
# 🗑 Delete All Data
# =========================================================
@router.delete("/delete-all")
async def delete_all(request: Request, collection=Depends(get_chroma_collection)):

    data = await run_in_threadpool(collection.get)
    ids = data.get("ids", [])

    if ids:
        await run_in_threadpool(collection.delete, ids=ids)

    return JSONResponse(
        {"message": "🗑 All data deleted successfully"},
        headers=build_cors_headers(request),
    )