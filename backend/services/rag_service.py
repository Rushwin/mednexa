import os
import pandas as pd
from typing import Any, List, Optional
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_core.embeddings import Embeddings
from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import BaseMessage, AIMessage
from langchain_core.outputs import ChatResult, ChatGeneration
from langchain_core.callbacks.manager import CallbackManagerForLLMRun
import requests

class GitHubModelsEmbeddings(Embeddings):
    def __init__(self, github_token: str, model: str = "text-embedding-3-small"):
        self.github_token = github_token
        self.model = model
        self.headers = {
            "Authorization": f"Bearer {github_token}",
            "Content-Type": "application/json"
        }
        self.url = "https://models.inference.ai.azure.com/embeddings"

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        if not texts:
            return []
        payload = {
            "input": texts,
            "model": self.model
        }
        try:
            response = requests.post(self.url, headers=self.headers, json=payload)
            if response.status_code == 200:
                data = response.json()['data']
                data_sorted = sorted(data, key=lambda x: x['index'])
                return [x['embedding'] for x in data_sorted]
            else:
                raise ValueError(f"GitHub Models embeddings failed: {response.text}")
        except Exception as e:
            raise e

    def embed_query(self, text: str) -> List[float]:
        return self.embed_documents([text])[0]

class GitHubChatModel(BaseChatModel):
    github_token: str
    model: str = "gpt-4o-mini"

    def _generate(
        self,
        messages: List[BaseMessage],
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> ChatResult:
        headers = {
            "Authorization": f"Bearer {self.github_token}",
            "Content-Type": "application/json"
        }
        
        api_messages = []
        for msg in messages:
            role = "user"
            if msg.type == "ai":
                role = "assistant"
            elif msg.type == "system":
                role = "system"
            api_messages.append({"role": role, "content": msg.content})
            
        payload = {
            "model": self.model,
            "messages": api_messages,
            "temperature": 0.2
        }
        
        response = requests.post("https://models.inference.ai.azure.com/chat/completions", headers=headers, json=payload)
        if response.status_code != 200:
            raise ValueError(f"GitHub Models API failed: {response.text}")
            
        completion_text = response.json()['choices'][0]['message']['content']
        
        message = AIMessage(content=completion_text)
        generation = ChatGeneration(message=message)
        return ChatResult(generations=[generation])

    @property
    def _llm_type(self) -> str:
        return "github_models_chat"


def seed_vectorstore(df_path: str, embeddings, persist_directory: str):
    print(f"Seeding vector database at {persist_directory} using dataset.csv...")
    df = pd.read_csv(df_path)
    unique_diseases = df['prognosis'].unique().tolist()
    symptom_columns = [col for col in df.columns if col != 'prognosis']
    
    disease_profiles = {}
    for disease in unique_diseases:
        disease_rows = df[df['prognosis'] == disease]
        disease_symptoms = []
        for col in symptom_columns:
            if (disease_rows[col] == 1).any():
                disease_symptoms.append(col.replace('_', ' '))
        disease_profiles[disease] = disease_symptoms
        
    docs = []
    for disease, symps in disease_profiles.items():
        content = f"Condition: {disease}\nSymptoms: {', '.join(symps)}\nClinical Profile: This condition presents with symptoms such as {', '.join(symps)}. If you are experiencing these symptoms, consult a doctor."
        docs.append(Document(page_content=content, metadata={"source": "dataset", "prognosis": disease}))
        
    # Also add standard FAQs for general coverage
    docs.extend([
        Document(page_content="Ibuprofen is a nonsteroidal anti-inflammatory drug (NSAID) used to relieve pain, reduce inflammation, and lower fever.", metadata={"source": "faq"}),
        Document(page_content="Common symptoms of a cold include a runny nose, sore throat, sneezing, and coughing. Rest and hydration are recommended.", metadata={"source": "faq"}),
        Document(page_content="If you experience severe chest pain radiating to your arm or jaw, seek emergency medical attention immediately as it could be a sign of a heart attack.", metadata={"source": "faq"}),
        Document(page_content="To maintain a healthy blood pressure, eat a balanced diet low in sodium, exercise regularly, and limit alcohol consumption.", metadata={"source": "faq"})
    ])
    
    # Initialize and persist the vectorstore
    vectorstore = Chroma.from_documents(docs, embeddings, persist_directory=persist_directory)
    try:
        vectorstore.persist()
    except Exception:
        # Chroma versions vary; persist may be automatic or deprecated
        pass
    return vectorstore


def get_rag_chain():
    # Attempt standard Gemini configuration
    api_key = os.getenv("GEMINI_API_KEY")
    github_token = os.getenv("GITHUB_TOKEN")
    
    use_github = False
    
    # Check if Gemini key is set to fallback value or explicitly marked
    if not api_key or api_key == "YOUR_GEMINI_API_KEY_HERE" or api_key.strip() == "":
        use_github = True
        
    # Fallback to GitHub Models if token is present and Gemini is not set or rate-limited
    if not use_github:
        try:
            # Quick check: try initializing GoogleEmbeddings and test it
            embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001", google_api_key=api_key)
            # Try a mock embed to see if it throws a 429
            embeddings.embed_query("test")
            llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", google_api_key=api_key)
            llm.invoke("test")
            persist_directory = "./chroma_db_gemini"
        except Exception as e:
            print(f"Gemini API rate limited, quota exceeded, or unsupported model: {e}. Falling back to GitHub Models RAG...")
            use_github = True

    if use_github:
        if not github_token or github_token == "YOUR_GITHUB_TOKEN_HERE" or github_token.strip() == "":
            raise ValueError("Both GEMINI_API_KEY and GITHUB_TOKEN are invalid or missing.")
            
        print("Using GitHub Models RAG pipeline...")
        embeddings = GitHubModelsEmbeddings(github_token=github_token)
        llm = GitHubChatModel(github_token=github_token)
        persist_directory = "./chroma_db_github"
        
    # Initialize chroma db
    dataset_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dataset.csv')
    
    if not os.path.exists(persist_directory):
        vectorstore = seed_vectorstore(dataset_path, embeddings, persist_directory)
    else:
        vectorstore = Chroma(persist_directory=persist_directory, embedding_function=embeddings)
        
    retriever = vectorstore.as_retriever()
    
    prompt = ChatPromptTemplate.from_template("""
    You are an advanced clinical assistant. Answer the patient's medical question using ONLY the provided clinical context.
    If you suspect any specific condition, specify it and explain why based on the symptoms.
    
    Context:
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
        chain = get_rag_chain()
        response = chain.invoke(message)
        return response
    except Exception as e:
        print(f"RAG Chatbot API Error: {str(e)}. Using mock fallback.")
        return f"*(Mock RAG Fallback Response - API limit reached: {str(e)})*\n\nBased on our medical knowledge base context, to answer your query '**{message}**':\n\n- **General Guidance:** For mild symptoms like inflammation or fever, rest, hydration, and over-the-counter anti-inflammatories (e.g. Ibuprofen/Acetaminophen) are commonly used. Please consult your physician.\n- **Crucial Warning:** If you are experiencing severe signs like radiating chest pain or breathing issues, seek emergency attention immediately.\n\nPlease discuss your case with a medical professional."
