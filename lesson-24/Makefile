.PHONY: claude ollama blocks blocks-ollama tools schemas test

# make blocks QUESTION="Remind me to call my mother in 3 hours."
QUESTION_ARG = $(if $(QUESTION),"$(QUESTION)")

claude:
	npm run start:claude

ollama:
	npm run start:ollama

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
