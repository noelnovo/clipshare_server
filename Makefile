BIN          := plusboard
BIN_WIN      := plusboard.exe
BIN_LNX      := plusboard-linux-amd64
BIN_ALPINE   := plusboard-alpine-amd64
BIN_ARCH     := plusboard-arch-amd64
INSTALL_DIR  ?= $(HOME)/.local/bin
VERSION_FILE := src/internal/version/version.go

VERSION := $(shell sed -n 's/.*const Version = "\([^"]*\)".*/\1/p' $(VERSION_FILE))
VERSION_BASE := $(shell echo "$(VERSION)" | sed 's/-.*//')
VERSION_NUMERIC := $(VERSION_BASE).0
DIST    := dist

GO_LDFLAGS := -s -w

.PHONY: all build build-linux build-windows build-all release version install uninstall clean test installer

all: build

build: ## Build for the current platform
	go build -o $(BIN) ./src/cmd/plusboard

build-linux: ## Cross-compile a static Linux amd64 binary (works on Alpine, Arch, and other glibc/musl distros)
	CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags "$(GO_LDFLAGS)" -o $(BIN_LNX) ./src/cmd/plusboard

build-alpine: ## Cross-compile a static Linux amd64 binary for Alpine Linux (musl)
	CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags "$(GO_LDFLAGS)" -o $(BIN_ALPINE) ./src/cmd/plusboard

build-arch: ## Cross-compile a Linux amd64 binary for Arch Linux (glibc)
	GOOS=linux GOARCH=amd64 go build -ldflags "$(GO_LDFLAGS)" -o $(BIN_ARCH) ./src/cmd/plusboard

build-windows: ## Cross-compile a Windows amd64 binary
	GOOS=windows GOARCH=amd64 go build -ldflags "$(GO_LDFLAGS)" -o $(BIN_WIN) ./src/cmd/plusboard

build-all: build-alpine build-arch build-windows ## Build release binaries for Alpine, Arch, and Windows into $(DIST)
	@mkdir -p $(DIST)
	cp $(BIN_ALPINE) $(DIST)/plusboard-$(VERSION)-alpine-amd64
	cp $(BIN_ARCH) $(DIST)/plusboard-$(VERSION)-arch-amd64
	cp $(BIN_WIN) $(DIST)/plusboard-$(VERSION)-windows-amd64.exe
	cd $(DIST) && sha256sum plusboard-$(VERSION)-alpine-amd64 plusboard-$(VERSION)-arch-amd64 plusboard-$(VERSION)-windows-amd64.exe > checksums.txt
	@echo "Release artifacts in $(DIST)/"

installer: build-windows ## Build a Windows NSIS installer (needs makensis)
	@mkdir -p $(DIST)
	cp $(BIN_WIN) $(DIST)/plusboard-$(VERSION)-windows-amd64.exe
	GOOS=windows GOARCH=amd64 go build -ldflags "$(GO_LDFLAGS) -H windowsgui" -o $(DIST)/plusboardw.exe ./src/cmd/plusboard
	makensis -V2 -WX -INPUTCHARSET UTF8 windows/connect.nsi
	makensis -V2 -WX -INPUTCHARSET UTF8 -DAPP_VERSION=$(VERSION) -DAPP_VERSION_NUMERIC=$(VERSION_NUMERIC) windows/plusboard-installer.nsi

release: build-all installer ## Build all release binaries and the Windows installer

version: ## Print the application version used by release artifacts
	@printf '%s\n' "$(VERSION)"

install: build ## Symlink $(BIN) into $(INSTALL_DIR) and print PATH hint
	@mkdir -p $(INSTALL_DIR)
	@ln -sf "$(CURDIR)/$(BIN)" "$(INSTALL_DIR)/$(BIN)"
	@echo "Installed $(INSTALL_DIR)/$(BIN) -> $(CURDIR)/$(BIN)"
	@echo "Make sure $(INSTALL_DIR) is on your PATH (e.g. export PATH=\$$HOME/.local/bin:\$$PATH)"

uninstall: ## Remove the symlink from $(INSTALL_DIR)
	@rm -f "$(INSTALL_DIR)/$(BIN)"
	@echo "Removed $(INSTALL_DIR)/$(BIN)"

clean: ## Remove built binaries
	rm -rf $(BIN) $(BIN_WIN) $(BIN_LNX) $(DIST)

test: ## Run unit tests and go vet
	go test ./src/cmd/... ./src/internal/...
	go vet ./...

integration-test: ## Build image and run Docker integration tests
	docker build -t plusboard:integration .
	# -parallel 2: each test creates its own Docker bridge network; hosts with a
	# small default address pool (e.g. this one) exhaust it under full parallelism.
	go test ./src/tests/integration/... -count=1 -v -parallel 2

integration-test-clean: ## Remove integration test Docker images
	docker rmi plusboard:integration || true

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'
