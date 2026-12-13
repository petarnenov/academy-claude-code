.PHONY: claude ollama fine-grained fine-grained-ollama chat chat-ollama results results-ollama blocks blocks-ollama tools schemas test

# make chat (interactive) or make chat TURNS='"What day is 103 days from today?" "And 10 days after that?"'
# make fine-grained QUESTION="Write an article about solar sails and save it."
# make results QUESTION="Remind me to call my mother in 3 hours."
QUESTION_ARG = $(if $(QUESTION),"$(QUESTION)")

claude:
	npm run start:claude

ollama:
	npm run start:ollama

fine-grained:
	@npm run --silent start:fine-grained:claude -- $(QUESTION_ARG)

fine-grained-ollama:
	@npm run --silent start:fine-grained:ollama -- $(QUESTION_ARG)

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

.PHONY: text-edit
text-edit:
	@npm run --silent start:text-edit -- $(QUESTION_ARG)

.PHONY: text-edit-ollama
text-edit-ollama:
	@npm run --silent start:text-edit:ollama -- $(QUESTION_ARG)

.PHONY: web-search web-search-ollama
web-search:
	@npm run --silent start:web-search -- $(QUESTION_ARG)

web-search-ollama:
	@npm run --silent start:web-search:ollama -- $(QUESTION_ARG)
