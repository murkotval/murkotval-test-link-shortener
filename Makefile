DB_NAME ?= link_shortener

.PHONY: install dev migrate seed test test-unit test-integration
.PHONY: db-create db-start db-stop docker-up docker-down reset-db reset-db-local
.PHONY: setup-docker setup-local

install:
	npm install

dev:
	npm run dev

migrate:
	npm run migrate

seed:
	npm run seed

test:
	npm test

test-unit:
	npm run test:unit

test-integration:
	npm run test:integration

db-create:
	@echo "Creating database '$(DB_NAME)' if not exists..."
	@createdb $(DB_NAME) 2>/dev/null || echo "Database '$(DB_NAME)' already exists"

db-start:
	docker compose up -d db

db-stop:
	docker compose stop db

docker-up:
	docker compose up --build

docker-down:
	docker compose down

reset-db:
	docker compose down -v
	docker compose up -d db
	sleep 3
	npm run migrate
	npm run seed

reset-db-local:
	npm run migrate:rollback
	npm run migrate
	npm run seed

setup-local: install db-create migrate seed
	@echo ""
	@echo "=== Setup complete ==="
	@echo "Run 'make dev' to start the server."
	@echo ""

setup-docker: install db-start migrate seed
	@echo ""
	@echo "=== Setup complete ==="
	@echo "Run 'make dev' to start the server."
	@echo ""
