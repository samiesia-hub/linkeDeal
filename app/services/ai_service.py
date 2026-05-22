import json
import random
from typing import Dict, Any, List
from groq import Groq
from app.config import settings

class AIService:
    def __init__(self):
        self.is_mock = settings.MOCK_AI or not settings.GROQ_API_KEY
        if not self.is_mock:
            try:
                self.client = Groq(api_key=settings.GROQ_API_KEY)
            except Exception as e:
                print(f"[ERROR] Failed to initialize Groq client: {str(e)}. Falling back to MOCK mode.")
                self.is_mock = True

    def analyze_startup_pitch(self, pitch_text: str) -> Dict[str, Any]:
        """
        Analyzes the startup's idea or PDF content using Groq.
        Classifies the startup by theme, funding requested, executive summary, and assigns a merit score.
        """
        if self.is_mock:
            merits = ["Bronze", "Silver", "Gold", "Platinum"]
            selected_merit = random.choice(merits)
            themes = ["Fintech", "Artificial Intelligence", "Edtech", "Healthtech", "Biotech", "SaaS"]
            selected_theme = random.choice(themes)
            return {
                "company_name": "Innovation Labs",
                "theme": selected_theme,
                "funding_requested": float(random.randint(5, 500) * 1000),
                "description": "A pioneering enterprise developing highly scalable solutions to solve critical workflow automation bottlenecks.",
                "merit_score": selected_merit,
                "ai_analysis_summary": f"This startup exhibits strong potential in the {selected_theme} sector. Evaluated under our Venture Capital scorecard, it receives a {selected_merit} rating. The idea is highly viable with a clear target market and modern tech architecture, although long-term user retention strategies need further detail."
            }

        system_instruction = (
            "You are a world-class Venture Capital Investment Analyst. Your job is to analyze the pitch text of a startup "
            "and classify it into a structured JSON response.\n"
            "You must assign a merit score of exactly one of the following: 'Bronze', 'Silver', 'Gold', or 'Platinum'.\n"
            "Criteria:\n"
            "- Bronze: Basic idea, needs significant work, crowded market.\n"
            "- Silver: Sound business model, solid team, moderate innovation.\n"
            "- Gold: High innovation, clear growth plan, strong market fit, highly recommended.\n"
            "- Platinum: Exceptional, game-changing technology, massive market, outstanding potential.\n\n"
            "You MUST return a valid JSON object ONLY. Do not include any markdown styling, ticks, or text around it. "
            "The JSON structure must match this exact format:\n"
            "{\n"
            '  "company_name": "Name of the startup if mentioned, else default to \'Unknown Startup\'",\n'
            '  "theme": "The sector/theme like Fintech, AI, Edtech, etc.",\n'
            '  "funding_requested": 150000.00,\n'
            '  "description": "A 2-3 sentence executive description of the idea.",\n'
            '  "merit_score": "Bronze/Silver/Gold/Platinum",\n'
            '  "ai_analysis_summary": "A 1-paragraph detailed analytical justification for the merit rating."\n'
            "}"
        )

        try:
            response = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": f"Please analyze this startup pitch deck/description:\n\n{pitch_text[:8000]}"}
                ],
                model=settings.GROQ_MODEL,
                temperature=0.2,
                response_format={"type": "json_object"}
            )
            data = json.loads(response.choices[0].message.content)
            # Guarantee schema alignment
            return {
                "company_name": data.get("company_name", "Unknown Startup"),
                "theme": data.get("theme", "General"),
                "funding_requested": float(data.get("funding_requested", 0.0)),
                "description": data.get("description", "No description generated."),
                "merit_score": data.get("merit_score", "Bronze"),
                "ai_analysis_summary": data.get("ai_analysis_summary", "No detailed analysis provided.")
            }
        except Exception as e:
            print(f"[ERROR] Groq API error during pitch analysis: {str(e)}")
            # Fail gracefully with a safe fallback rather than crashing
            return {
                "company_name": "Startup Candidate",
                "theme": "General",
                "funding_requested": 0.0,
                "description": "FastAPI processed pitch deck candidate.",
                "merit_score": "Bronze",
                "ai_analysis_summary": f"Could not perform deep analysis due to service error: {str(e)}. Defaulted to basic tier."
            }

    def startup_chat_assistant(self, user_message: str, chat_history: List[Dict[str, str]], memory_summary: str) -> str:
        """
        Chat assistant for Startup users.
        Injects the startup's conversation memory to remember details and guides them on refining their pitch.
        """
        if self.is_mock:
            return f"Mock Assistant Response: That is a wonderful detail! Since you mentioned earlier that: '{memory_summary}', this aligns perfectly with your goals. Let's draft your marketing strategy."

        system_instruction = (
            "You are 'DealMaker AI', a friendly and professional VC advisor helping startups explain and polish their ideas.\n"
            "You have memory of their past ideas/discussions. This is what you know about them:\n"
            f"--- START MEMORY ---\n{memory_summary}\n--- END MEMORY ---\n\n"
            "Interact with them naturally. Help them improve their business model, financial pitch, and prepare them for investors."
        )

        formatted_messages = [{"role": "system", "content": system_instruction}]
        # Limit history to prevent context overflow (keep last 8 messages)
        for msg in chat_history[-8:]:
            formatted_messages.append({"role": msg["role"], "content": msg["content"]})
        formatted_messages.append({"role": "user", "content": user_message})

        try:
            response = self.client.chat.completions.create(
                messages=formatted_messages,
                model=settings.GROQ_MODEL,
                temperature=0.7
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"I'm sorry, I encountered a brief system error while processing your request: {str(e)}"

    def investor_chat_assistant(self, user_message: str, chat_history: List[Dict[str, str]], memory_summary: str, startups_list: List[Dict[str, Any]]) -> str:
        """
        Chat assistant for Investor users.
        Injects the investor's search preferences, along with a list of currently registered startups from the DB,
        allowing the AI to recommend specific registered startups that match their investment focus.
        """
        if self.is_mock:
            if startups_list:
                startup = random.choice(startups_list)
                return f"Mock Investor Broker: Based on your search criteria and memory summary ('{memory_summary}'), I highly recommend looking at '{startup['company_name']}'. They operate in {startup['theme']} with a {startup['merit_score']} merit rating, seeking ${startup['funding_requested']:,}."
            return f"Mock Investor Broker: I'm scanning our deal flow right now. Since your preference is '{memory_summary}', I will alert you as soon as a fitting startup registers."

        # Format database startup listings for LLM consumption
        startups_context = ""
        if startups_list:
            for s in startups_list:
                startups_context += (
                    f"- Company: {s['company_name']} | Theme: {s['theme']} | Merit Rating: {s['merit_score']} | "
                    f"Funding Needed: ${s['funding_requested']:,} | Description: {s['description']}\n"
                )
        else:
            startups_context = "No registered startups are currently in the database."

        system_instruction = (
            "You are 'DealMaker AI', a premier investment advisor helping investors search for deal flows.\n"
            "Here is the investor's memory of past interests/preferences:\n"
            f"--- INVESTOR PREFERENCES ---\n{memory_summary}\n\n"
            "Here are all the registered startups in our database:\n"
            f"--- DATABASE STARTUPS ---\n{startups_context}\n"
            "Your goal is to answer the investor's query. If they ask for recommendations or specific ideas, match their "
            "request against the DATABASE STARTUPS. Cite actual startups from the list and explain why they match. "
            "Be professional, direct, and highlight merit ratings (Platinum and Gold are top tier)."
        )

        formatted_messages = [{"role": "system", "content": system_instruction}]
        for msg in chat_history[-8:]:
            formatted_messages.append({"role": msg["role"], "content": msg["content"]})
        formatted_messages.append({"role": "user", "content": user_message})

        try:
            response = self.client.chat.completions.create(
                messages=formatted_messages,
                model=settings.GROQ_MODEL,
                temperature=0.5
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"I encountered a temporary connection issue while searching our deal flow database: {str(e)}"

    def consolidate_memory(self, past_summary: str, chat_session: List[Dict[str, str]]) -> str:
        """
        Consolidates the recent conversation and merges it with the past summary.
        This provides the AI with a single condensed history block for future sessions.
        """
        if not chat_session:
            return past_summary

        chat_transcript = ""
        for msg in chat_session:
            chat_transcript += f"{msg['role'].upper()}: {msg['content']}\n"

        if self.is_mock:
            return f"{past_summary} User discussed potential plans for expansion and refining cash-flow models."

        system_instruction = (
            "You are a data memory consolidator. Your job is to take an existing summary of a user's background/ideas "
            "and append new facts learned from their recent chat transcript.\n"
            "Compile everything into a single, clean paragraph. Focus on business ideas, funding requests, "
            "preferred themes, and user questions. Keep it objective, professional, and under 150 words."
        )

        prompt = (
            f"--- EXISTING SUMMARY ---\n{past_summary}\n\n"
            f"--- RECENT CONVERSATION TRANSCRIPT ---\n{chat_transcript}\n"
            "Provide the updated, consolidated single-paragraph summary."
        )

        try:
            response = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": prompt}
                ],
                model=settings.GROQ_MODEL,
                temperature=0.3
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"[ERROR] Failed to consolidate conversation memory: {str(e)}")
            return past_summary  # Return old summary safely on error

ai_service = AIService()
