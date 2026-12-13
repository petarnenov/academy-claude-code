.PHONY: claude ollama chat chat-ollama results results-ollama blocks blocks-ollama tools schemas test

# make chat (interactive) or make chat TURNS='"What day is 103 days from today?" "And 10 days after that?"'
# make results QUESTION="Remind me to call my mother in 3 hours."
QUESTION_ARG = $(if $(QUESTION),"$(QUESTION)")

claude:
	npm run start:claude

ollama:
	npm run start:ollama

chat:
	@npm run --silent start:chat:claude -- $(TURNS)

chat-ollama:
	@npm run --silent start:chat:ollama -- $(TURNS)

results:
	@npm run --silent start:results:claude -- $(QUESTION_ARG)

results-ollama:
	@npm run --silent start:results:ollama -- $(QUESTION_ARG)

blocks:
	@npm run --silent start:blocks:claude -- $(QUESTION_ARG)

blocks-ollama:
	@npm run --silent start:blocks:ollama -- $(QUESTION_ARG)

tools:
	npm run start:tools

schemas:
	npm run start:schemas

test:
	npm test
