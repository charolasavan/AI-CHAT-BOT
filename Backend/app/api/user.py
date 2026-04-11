from fastapi import APIRouter, UploadFile, File, Depends
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi import Request, Response
from fastapi.concurrency import run_in_threadpool
from app.db.dependencies import get_chroma_collection
from app.services.embeddings import get_embedding
from app.services.pdf_to_text import extract_file_text_from_bytes
from app.services.groq_service import generate_groq_stream, is_rate_limit_error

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
                    include=["documents", "distances", "metadatas"]
                )
                
                if results and results.get("documents") and results["documents"][0]:
                    docs = results["documents"][0]
                    distances = results["distances"][0]
                    metadatas = results["metadatas"][0]
                print(f"Chroma docs count: {len(docs)}, distances: {distances}")
            except Exception as e:
                print(f"⚠️ Chroma query failed: {e}")

            if not docs or len(docs) == 0:
                print("🤖 No data found in Vector DB. Asking Groq API...")
                try:
                    async for chunk in groq_fallback(query, collection):
                        yield f"data: {json.dumps(chunk)}\n\n"
                except Exception as ge:
                    if is_rate_limit_error(ge):
                        yield f"data: {json.dumps('⚠️ **API limit reached.** No data found in database and API quota exceeded.')}\n\n"
                    else:
                        yield f"data: {json.dumps(f'⚠ Error: {str(ge)}')}\n\n"
                return

            paired = list(zip(docs, distances, metadatas))
            paired.sort(key=lambda x: x[1])

            best_doc, best_distance, best_meta = paired[0]
            similarity = max(0.0, 1.0 - best_distance)
            print(f"📊 Best Database Context Distance: {best_distance} (Similarity: {similarity:.3f})")

            # ========================================================
            # SCENARIO 1: PERFECT EXACT DB MATCH (Cached AI response)
            # ========================================================
            if similarity >= 0.85 and best_meta.get("source") == "ai_memory":
                print(f"⚡ Found exact cached AI response! Bypassing API completely to save quota.")
                # We saved it as format 'Q: ...\nA: ...' so split out just the 'A: '
                answer_only = best_doc.split("\nA: ", 1)[-1] if "\nA: " in best_doc else best_doc
                yield f"data: {json.dumps(f'**[Source: Cached Memory]** ' + answer_only)}\n\n"
                return

            # ========================================================
            # SCENARIO 2: COMPLEX PROMPT / PDF VECTOR (Synthesis needed)
            # ========================================================
            # Lowered threshold to 0.20 to catch valid results (Gemini embeddings typically score lower)
            if similarity >= 0.20:
                print(f"✅ Found PDF context. Sending to AI API to generate a perfect result...")
                top_contexts = [doc for doc, dist, meta in paired[:3]]
                aggregated_context = "\n\n---\n\n".join(top_contexts)
                
                try:
                    async for chunk in groq_fallback(query, collection, context=aggregated_context):
                        yield f"data: {json.dumps(chunk)}\n\n"
                except Exception as api_err:
                    if is_rate_limit_error(api_err):
                        # API quota exceeded: aggressively fallback to raw DB text so the user gets *something*
                        yield f"data: {json.dumps(f'**[Source: Raw PDF Chunk]** ' + best_doc)}\n\n"
                    else:
                        yield f"data: {json.dumps(f'⚠ Error: {str(api_err)}')}\n\n"
                return

            # ========================================================
            # SCENARIO 3: NO RELEVANT DB CONTEXT (General chatbot question)
            # ========================================================
            print("🤖 Vector found is NOT relevant enough. Falling back to Groq API as general bot...")
            try:
                async for chunk in groq_fallback(query, collection):
                    yield f"data: {json.dumps(chunk)}\n\n"
            except Exception as ge:
                if is_rate_limit_error(ge):
                    yield f"data: {json.dumps('⚠️ **API limit reached.** Please try again later.')}\n\n"
                else:
                    yield f"data: {json.dumps(f'⚠ Error: {str(ge)}')}\n\n"
            return

        except Exception as e:
            yield f"data: {json.dumps(f'⚠ Error: {str(e)}')}\n\n"

    return StreamingResponse(
        response_generator(),
        media_type="text/event-stream",
        headers=build_cors_headers(request),
    )


# =========================================================
# 🔥 Groq Fallback + Auto Store AI Responses
# =========================================================
async def groq_fallback(query: str, collection, context: str = ""):

    full_answer = ""
    
    if context:
        yield f"data: {json.dumps('**[Source: Database Synthesized by AI]** ')}\n\n"
    else:
        yield f"data: {json.dumps('**[Source: AI API]** ')}\n\n"
    
    system_msg = "You are a concise, helpful AI Chatbot."
    prompt = query
    if context:
        prompt = (
            f"Context: {context}\n"
            f"User: {query}\n"
            f"Answer based on context. If unrelated, answer naturally."
        )

    async for chunk in generate_groq_stream(prompt, system_message=system_msg):
        full_answer += chunk
        # If rate limit hit
        if "RATE_LIMIT_EXCEEDED" in full_answer:
            yield "\n\n⚠️ **API limit reached.** The API quota has been exceeded. Please try again later."
            print("⚠️ API rate limit exceeded, skipping storage.")
            return
        yield chunk

    if not full_answer or len(full_answer) < 5:
        return

    # Do not store if API returned an error
    if "⚠ Groq failed:" in full_answer:
        print("API error detected, skipping storage.")
        return

    # User requested: "any result from api and store my db and show user and give optimise result"
    # Store AI response to Vector DB to be fetched later
    print("✅ Answer streamed successfully. Storing into DB as requested.")
    try:
        combined_text = f"Q: {query}\nA: {full_answer}"
        new_embedding = await run_in_threadpool(get_embedding, combined_text)
        new_id = str(uuid.uuid4())
        await run_in_threadpool(
            collection.add,
            ids=[new_id],
            documents=[combined_text],
            embeddings=[new_embedding],
            metadatas=[{"source": "ai_memory", "query": query}]
        )
        print("✅ Stored API response to Chroma DB!")
    except Exception as db_err:
        print(f"⚠️ Failed to store API response: {db_err}")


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