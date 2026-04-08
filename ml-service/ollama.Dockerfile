FROM ollama/ollama

EXPOSE 11434

CMD ["ollama", "run", "codellama:7b-instruct"]
