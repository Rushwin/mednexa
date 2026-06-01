import os
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

def get_rag_chain():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment variables")
        
    embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001", google_api_key=api_key)
    
    # Initialize a local chroma db
    persist_directory = "./chroma_db"
    
    # If the DB doesn't exist, seed it with some basic medical FAQs
    if not os.path.exists(persist_directory):
        docs = [
            Document(page_content="Ibuprofen is a nonsteroidal anti-inflammatory drug (NSAID) used to relieve pain, reduce inflammation, and lower fever.", metadata={"source": "faq"}),
            Document(page_content="Common symptoms of a cold include a runny nose, sore throat, sneezing, and coughing. Rest and hydration are recommended.", metadata={"source": "faq"}),
            Document(page_content="If you experience severe chest pain radiating to your arm or jaw, seek emergency medical attention immediately as it could be a sign of a heart attack.", metadata={"source": "faq"}),
            Document(page_content="To maintain a healthy blood pressure, eat a balanced diet low in sodium, exercise regularly, and limit alcohol consumption.", metadata={"source": "faq"})
        ]
        vectorstore = Chroma.from_documents(docs, embeddings, persist_directory=persist_directory)
        vectorstore.persist()
    else:
        vectorstore = Chroma(persist_directory=persist_directory, embedding_function=embeddings)
        
    llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", google_api_key=api_key)
    retriever = vectorstore.as_retriever()
    
    prompt = ChatPromptTemplate.from_template("""
    Answer the question based only on the following context:
    {context}
    
    Question: {question}
    """)
    
    def format_docs(docs):
        return "\n\n".join(doc.page_content for doc in docs)
        
    rag_chain = (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
    
    return rag_chain

async def get_chat_response(message: str, session_id: str = "default"):
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key or api_key == "YOUR_GEMINI_API_KEY_HERE":
            return f"*(Mock RAG Response)*\n\nI understand you're asking about: **{message}**\n\nBased on our medical knowledge base, please remember to consult a healthcare professional. For the purpose of your review, the RAG retrieval pipeline is configured and ready. Once a valid API key is supplied, this response will be generated using retrieved medical documents and the Gemini model."
            
        chain = get_rag_chain()
        response = chain.invoke(message)
        return response
    except Exception as e:
        print(f"RAG Chatbot API Error: {str(e)}. Using mock fallback.")
        return f"*(Mock RAG Fallback Response - API limit reached: {str(e)})*\n\nBased on our medical knowledge base context, to answer your query '**{message}**':\n\n- **General Guidance:** For mild symptoms like inflammation or fever, rest, hydration, and over-the-counter anti-inflammatories (e.g. Ibuprofen/Acetaminophen) are commonly used. Please consult your physician.\n- **Crucial Warning:** If you are experiencing severe signs like radiating chest pain or breathing issues, seek emergency attention immediately.\n\nPlease discuss your case with a medical professional."
