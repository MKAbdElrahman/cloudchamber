# Check to see if we can use ash, in Alpine images, or default to BASH.
SHELL_PATH = /bin/ash
SHELL = $(if $(wildcard $(SHELL_PATH)),/bin/ash,/bin/bash)

# Deploy First Mentality

# ==============================================================================
# Go Installation
#
#	You need to have Go version 1.27 to run this code.
#
#	https://go.dev/dl/
#
#	If you are not allowed to update your Go frontend, you can install
#	and use a 1.27 frontend.
#
#	$ go install golang.org/dl/go1.27@latest
#	$ go1.27 download
#
#	This means you need to use `go1.27` instead of `go` for any command
#	using the Go frontend tooling from the makefile.

# ==============================================================================
# Brew Installation
#
#	Having brew installed will simplify the process of installing all the tooling.
#
#	Run this command to install brew on your machine. This works for Linux, Mac and Windows.
#	The script explains what it will do and then pauses before it does it.
#	$ /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
#
#	WINDOWS MACHINES
#	These are extra things you will most likely need to do after installing brew
#
# 	Run these three commands in your terminal to add Homebrew to your PATH:
# 	Replace <name> with your username.
#	$ echo '# Set PATH, MANPATH, etc., for Homebrew.' >> /home/<name>/.profile
#	$ echo 'eval "$(/home/linuxbrew/.linuxbrew/bin/brew shellenv)"' >> /home/<name>/.profile
#	$ eval "$(/home/linuxbrew/.linuxbrew/bin/brew shellenv)"
#
# 	Install Homebrew's dependencies:
#	$ sudo apt-get install build-essential
#
# 	Install GCC:
#	$ brew install gcc

# ==============================================================================
# Install Tooling and Dependencies
#
#	This project uses Docker and it is expected to be installed. Please provide
#	Docker at least 4 CPUs. To use Podman instead please alias Docker CLI to
#	Podman CLI or symlink the Docker socket to the Podman socket. More
#	information on migrating from Docker to Podman can be found at
#	https://podman-desktop.io/docs/migrating-from-docker.
#
#	Run these commands to install everything needed.
#	$ make dev-brew
#	$ make dev-docker
#	$ make dev-gotooling

# ==============================================================================
# Running Test
#
#	Running the tests is a good way to verify you have installed most of the
#	dependencies properly.
#
#	$ make test

# ==============================================================================
# Running The Project
#
#	$ make dev-up
#	$ make dev-update-apply
#	$ make token
#	$ export TOKEN=<token>
#	$ make users
#
#	You can use `make dev-status` to look at the status of your KIND cluster.

# ==============================================================================
# DEV NOTES
#
# Kind
# 	For full Kind v0.33 release notes: https://github.com/kubernetes-sigs/kind/releases/tag/v0.33.0
#
# RSA Keys
# 	To generate a private/public key PEM file.
# 	$ openssl genpkey -algorithm RSA -out private.pem -pkeyopt rsa_keygen_bits:2048
# 	$ openssl rsa -pubout -in private.pem -out public.pem
# 	$ ./admin genkey
#
# Testing Coverage
# 	$ go test -coverprofile p.out
# 	$ go tool cover -html p.out
#
# Module Call Examples
# 	$ curl https://proxy.golang.org/github.com/ardanlabs/conf/@v/list
# 	$ curl https://proxy.golang.org/github.com/ardanlabs/conf/v3/@v/list
# 	$ curl https://proxy.golang.org/github.com/ardanlabs/conf/v3/@v/v3.1.1.info
# 	$ curl https://proxy.golang.org/github.com/ardanlabs/conf/v3/@v/v3.1.1.mod
# 	$ curl https://proxy.golang.org/github.com/ardanlabs/conf/v3/@v/v3.1.1.zip
# 	$ curl https://sum.golang.org/lookup/github.com/ardanlabs/conf/v3@v3.1.1
#
# OPA Playground
# 	https://play.openpolicyagent.org/
# 	https://academy.styra.com/
# 	https://www.openpolicyagent.org/docs/latest/policy-reference/

# ==============================================================================
# Define dependencies

GOLANG          := golang:1.27
ALPINE          := alpine:3.24
KIND            := kindest/node:v1.37.0
POSTGRES        := postgres:18.6
LANGFUSE_POSTGRES   := postgres:17
GRAFANA         := grafana/grafana:13.2.1
PROMETHEUS      := prom/prometheus:v3.14.0
TEMPO           := grafana/tempo:3.0.3
LOKI            := grafana/loki:3.7.7
ALLOY           := grafana/alloy:v1.19.2
TEMPORAL_SERVER      := temporalio/server:1.32.2
TEMPORAL_ADMIN_TOOLS := temporalio/admin-tools:1.32.2
TEMPORAL_UI         := temporalio/ui:2.58.1
SEAWEEDFS           := chrislusf/seaweedfs:4.53
TUSD                := tusproject/tusd:v2.10.1
LITELLM             := docker.litellm.ai/berriai/litellm:v1.111.0
LANGFUSE_WEB        := docker.langfuse.com/langfuse/langfuse:4.86.0
LANGFUSE_WORKER     := docker.langfuse.com/langfuse/langfuse-worker:4.86.0
CLICKHOUSE          := clickhouse/clickhouse-server:26.3.62.3
REDIS               := redis:7
LANGFUSE_SEAWEEDFS  := chrislusf/seaweedfs:4.53

KIND_CLUSTER    := cloudchamber-dev
NAMESPACE       := cloudchamber-system
TEMPORAL_NAMESPACE := temporal-system
OBSERVABILITY_NAMESPACE := observability-system
LITELLM_NAMESPACE := litellm-system
LANGFUSE_NAMESPACE := langfuse-system
CLOUDCHAMBER_APP       := cloudchamber
AUTH_APP        := auth
BASE_IMAGE_NAME := localhost/cloudchamber
VERSION         := 0.0.1
CLOUDCHAMBER_IMAGE     := $(BASE_IMAGE_NAME)/$(CLOUDCHAMBER_APP):$(VERSION)
METRICS_IMAGE   := $(BASE_IMAGE_NAME)/metrics:$(VERSION)
AUTH_IMAGE      := $(BASE_IMAGE_NAME)/$(AUTH_APP):$(VERSION)
PIPELINE_WORKFLOW_IMAGE := $(BASE_IMAGE_NAME)/pipeline-workflow:$(VERSION)
PIPELINE_MEDIA_IMAGE    := $(BASE_IMAGE_NAME)/pipeline-media:$(VERSION)
PIPELINE_ASR_IMAGE      := $(BASE_IMAGE_NAME)/pipeline-asr:$(VERSION)
PIPELINE_FRAMES_IMAGE   := $(BASE_IMAGE_NAME)/pipeline-frames:$(VERSION)
PIPELINE_RENDER_IMAGE   := $(BASE_IMAGE_NAME)/pipeline-render:$(VERSION)

C4_DIR          := doc/architecture/c4
C4_CONTAINER    := structurizr-local
C4_PORT         := 2808
C4_IMAGE        := structurizr/structurizr@sha256:8aebde645a7cc8d3b9e1e774cd6d75a84ce45d74ae70eb783876182fe7db31a2

# VERSION       := "0.0.1-$(shell git rev-parse --short HEAD)"

# ==============================================================================
# Detect operating system and set the appropriate open command

UNAME_S := $(shell uname -s)
ifeq ($(UNAME_S),Darwin)
	OPEN_CMD := open
else
	OPEN_CMD := xdg-open
endif

# ==============================================================================
# Install dependencies

dev-gotooling:
	go install github.com/divan/expvarmon@latest
	go install github.com/rakyll/hey@latest
	go install honnef.co/go/tools/cmd/staticcheck@latest
	go install golang.org/x/vuln/cmd/govulncheck@latest
	go install golang.org/x/tools/cmd/goimports@latest
	go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
	go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest

dev-brew:
	brew update
	brew list kind || brew install kind
	brew list kubectl || brew install kubectl
	brew list kustomize || brew install kustomize
	brew list pgcli || brew install pgcli
	brew list watch || brew install watch
	brew list protobuf || brew install protobuf
	brew list grpcurl || brew install grpcurl

dev-docker:
	docker pull docker.io/$(GOLANG) & \
	docker pull docker.io/$(ALPINE) & \
	docker pull docker.io/$(KIND) & \
	docker pull docker.io/$(POSTGRES) & \
	docker pull docker.io/$(LANGFUSE_POSTGRES) & \
	docker pull docker.io/$(GRAFANA) & \
	docker pull docker.io/$(PROMETHEUS) & \
	docker pull docker.io/$(TEMPO) & \
	docker pull docker.io/$(LOKI) & \
	docker pull docker.io/$(ALLOY) & \
	docker pull docker.io/$(TEMPORAL_SERVER) & \
	docker pull docker.io/$(TEMPORAL_ADMIN_TOOLS) & \
	docker pull docker.io/$(TEMPORAL_UI) & \
	docker pull docker.io/$(SEAWEEDFS) & \
	docker pull docker.io/$(TUSD) & \
	docker pull $(LITELLM) & \
	docker pull $(LANGFUSE_WEB) & \
	docker pull $(LANGFUSE_WORKER) & \
	docker pull $(CLICKHOUSE) & \
	docker pull $(REDIS) & \
	docker pull $(LANGFUSE_SEAWEEDFS) & \
	wait;

# ==============================================================================
# Building containers

build: cloudchamber metrics auth pipeline-workers

cloudchamber:
	docker build \
		-f zarf/docker/dockerfile.cloudchamber \
		-t $(CLOUDCHAMBER_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

metrics:
	docker build \
		-f zarf/docker/dockerfile.metrics \
		-t $(METRICS_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

auth:
	docker build \
		-f zarf/docker/dockerfile.auth \
		-t $(AUTH_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

pipeline-workers: pipeline-workflow pipeline-media pipeline-asr pipeline-frames pipeline-render

pipeline-workflow:
	docker build \
		-f zarf/docker/dockerfile.pipeline-workflow \
		-t $(PIPELINE_WORKFLOW_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

pipeline-media:
	docker build \
		-f zarf/docker/dockerfile.pipeline-media \
		-t $(PIPELINE_MEDIA_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

pipeline-asr:
	docker build \
		-f zarf/docker/dockerfile.pipeline-asr \
		-t $(PIPELINE_ASR_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

pipeline-frames:
	docker build \
		-f zarf/docker/dockerfile.pipeline-frames \
		-t $(PIPELINE_FRAMES_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

pipeline-render:
	docker build \
		-f zarf/docker/dockerfile.pipeline-render \
		-t $(PIPELINE_RENDER_IMAGE) \
		--build-arg BUILD_TAG=$(VERSION) \
		--build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
		.

# ==============================================================================
# Running from within k8s/kind
# Docker Desktop 28.3.2 changed how it stores image layers, causing KIND's kind
# load docker-image command to fail with "content digest not found" errors. The
# workaround uses docker save | docker exec to bypass this incompatibility for
# the critical images allowing this to work without a network.

dev-up:
	kind create cluster \
		--image $(KIND) \
		--name $(KIND_CLUSTER) \
		--config zarf/k8s/dev/kind-config.yaml

	kubectl wait --timeout=120s --namespace=local-path-storage --for=condition=Available deployment/local-path-provisioner

	docker save $(POSTGRES) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(LANGFUSE_POSTGRES) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(GRAFANA) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(PROMETHEUS) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(TEMPO) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(LOKI) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(ALLOY) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(TEMPORAL_SERVER) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(TEMPORAL_ADMIN_TOOLS) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(TEMPORAL_UI) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(SEAWEEDFS) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(TUSD) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(LITELLM) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(LANGFUSE_WEB) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(LANGFUSE_WORKER) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(CLICKHOUSE) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(REDIS) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	docker save $(LANGFUSE_SEAWEEDFS) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import - & \
	wait;

dev-down:
	kind delete cluster --name $(KIND_CLUSTER)

dev-up-registry:
	KIND_CLUSTER_NAME=$(KIND_CLUSTER) ./zarf/k8s/dev/kind-with-registry.sh

dev-down-registry:
	kind delete cluster --name $(KIND_CLUSTER)
	docker stop kind-registry 2>/dev/null || true
	docker rm kind-registry 2>/dev/null || true

dev-status-all:
	kubectl get nodes -o wide
	kubectl get svc -o wide
	kubectl get pods -o wide --watch --all-namespaces

dev-status:
	watch -n 2 kubectl get pods -o wide --all-namespaces

# ------------------------------------------------------------------------------

dev-load:
	kind load docker-image $(CLOUDCHAMBER_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(METRICS_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(AUTH_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_WORKFLOW_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_MEDIA_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_ASR_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_FRAMES_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_RENDER_IMAGE) --name $(KIND_CLUSTER) & \
	wait;

dev-apply:
	kustomize build zarf/k8s/dev/tempo | kubectl apply -f -
	kustomize build zarf/k8s/dev/prometheus | kubectl apply -f -
	kustomize build zarf/k8s/dev/loki | kubectl apply -f -
	kustomize build zarf/k8s/dev/grafana | kubectl apply -f -
	kustomize build zarf/k8s/dev/alloy | kubectl apply -f -
	kustomize build zarf/k8s/dev/seaweedfs | kubectl apply -f -
	kustomize build zarf/k8s/dev/tusd | kubectl apply -f -

	kustomize build zarf/k8s/dev/database | kubectl apply -f -
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=120s sts/database

	kustomize build zarf/k8s/dev/temporal-db | kubectl apply -f -
	kubectl rollout status --namespace=$(TEMPORAL_NAMESPACE) --watch --timeout=120s sts/temporal-database

	kustomize build zarf/k8s/dev/temporal | kubectl apply -f -
	kubectl wait pods --namespace=$(TEMPORAL_NAMESPACE) --selector app=temporal-server --timeout=180s --for=condition=Ready
	kubectl wait pods --namespace=$(TEMPORAL_NAMESPACE) --selector app=temporal-ui --timeout=120s --for=condition=Ready

	kustomize build zarf/k8s/dev/litellm-db | kubectl apply -f -
	kubectl rollout status --namespace=$(LITELLM_NAMESPACE) --watch --timeout=120s sts/litellm-database

	kustomize build zarf/k8s/dev/langfuse-db | kubectl apply -f -
	kubectl rollout status --namespace=$(LANGFUSE_NAMESPACE) --watch --timeout=120s sts/langfuse-postgres

	kustomize build zarf/k8s/dev/langfuse | kubectl apply -f -
	kubectl wait pods --namespace=$(LANGFUSE_NAMESPACE) --selector app=langfuse-seaweedfs --timeout=180s --for=condition=Ready
	kubectl wait pods --namespace=$(LANGFUSE_NAMESPACE) --selector app=clickhouse --timeout=300s --for=condition=Ready
	kubectl wait pods --namespace=$(LANGFUSE_NAMESPACE) --selector app=redis --timeout=120s --for=condition=Ready
	kubectl wait pods --namespace=$(LANGFUSE_NAMESPACE) --selector app=langfuse-worker --timeout=600s --for=condition=Ready
	kubectl wait pods --namespace=$(LANGFUSE_NAMESPACE) --selector app=langfuse-web --timeout=600s --for=condition=Ready

	kustomize build zarf/k8s/dev/litellm | kubectl apply -f -
	kubectl wait pods --namespace=$(LITELLM_NAMESPACE) --selector app=litellm --timeout=180s --for=condition=Ready

	kustomize build zarf/k8s/dev/pipeline-workers | kubectl apply -f -
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-workflow
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-media
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-asr
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-frames
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-render

	kustomize build zarf/k8s/dev/auth | kubectl apply -f -
	kubectl wait pods --namespace=$(NAMESPACE) --selector app=$(AUTH_APP) --timeout=120s --for=condition=Ready

	kustomize build zarf/k8s/dev/cloudchamber | kubectl apply -f -
	kubectl wait pods --namespace=$(NAMESPACE) --selector app=$(CLOUDCHAMBER_APP) --timeout=120s --for=condition=Ready

dev-restart:
	kubectl rollout restart deployment $(AUTH_APP) --namespace=$(NAMESPACE)
	kubectl rollout restart deployment $(CLOUDCHAMBER_APP) --namespace=$(NAMESPACE)

# Workers keep the image tag 0.0.1, so loading a new image does not replace a
# running pod. Restart the five deployments and wait for them.
dev-restart-workers:
	kubectl rollout restart deployment/pipeline-workflow deployment/pipeline-media deployment/pipeline-asr deployment/pipeline-frames deployment/pipeline-render --namespace=$(NAMESPACE)
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-workflow
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-media
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-asr
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-frames
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=180s deployment/pipeline-render

dev-run: build dev-up dev-load dev-apply

dev-update: build dev-load dev-restart dev-restart-workers

dev-update-workers: pipeline-workers
	kind load docker-image $(PIPELINE_WORKFLOW_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_MEDIA_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_ASR_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_FRAMES_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(PIPELINE_RENDER_IMAGE) --name $(KIND_CLUSTER) & \
	wait
	kustomize build zarf/k8s/dev/pipeline-workers | kubectl apply -f -
	$(MAKE) dev-restart-workers

dev-update-apply: build dev-load dev-apply

dev-logs:
	kubectl logs --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP) --all-containers=true -f --tail=100 --max-log-requests=6 | go run api/tooling/logfmt/main.go -service=$(CLOUDCHAMBER_APP)

dev-logs-auth:
	kubectl logs --namespace=$(NAMESPACE) -l app=$(AUTH_APP) --all-containers=true -f --tail=100 | go run api/tooling/logfmt/main.go

# ------------------------------------------------------------------------------

dev-logs-init:
	kubectl logs --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP) -f --tail=100 -c init-migrate-seed

dev-describe-node:
	kubectl describe node

dev-describe-deployment:
	kubectl describe deployment --namespace=$(NAMESPACE) $(CLOUDCHAMBER_APP)

dev-describe-cloudchamber:
	kubectl describe pod --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP)

dev-describe-auth:
	kubectl describe pod --namespace=$(NAMESPACE) -l app=$(AUTH_APP)

dev-describe-database:
	kubectl describe pod --namespace=$(NAMESPACE) -l app=database

dev-describe-grafana:
	kubectl describe pod --namespace=$(OBSERVABILITY_NAMESPACE) -l app=grafana

# ------------------------------------------------------------------------------

dev-logs-db:
	kubectl logs --namespace=$(NAMESPACE) -l app=database --all-containers=true -f --tail=100

dev-logs-grafana:
	kubectl logs --namespace=$(OBSERVABILITY_NAMESPACE) -l app=grafana --all-containers=true -f --tail=100

dev-logs-tempo:
	kubectl logs --namespace=$(OBSERVABILITY_NAMESPACE) -l app=tempo --all-containers=true -f --tail=100

dev-logs-loki:
	kubectl logs --namespace=$(OBSERVABILITY_NAMESPACE) -l app=loki --all-containers=true -f --tail=100

dev-logs-alloy:
	kubectl logs --namespace=$(OBSERVABILITY_NAMESPACE) -l app=alloy --all-containers=true -f --tail=100

dev-logs-litellm:
	kubectl logs --namespace=$(LITELLM_NAMESPACE) -l app=litellm --all-containers=true -f --tail=100

dev-logs-langfuse:
	kubectl logs --namespace=$(LANGFUSE_NAMESPACE) -l 'app in (langfuse-web,langfuse-worker)' --all-containers=true -f --tail=100 --max-log-requests=6

# ------------------------------------------------------------------------------

dev-services-delete:
	kustomize build zarf/k8s/dev/cloudchamber | kubectl delete -f -
	kustomize build zarf/k8s/dev/grafana | kubectl delete -f -
	kustomize build zarf/k8s/dev/tempo | kubectl delete -f -
	kustomize build zarf/k8s/dev/loki | kubectl delete -f -
	kustomize build zarf/k8s/dev/alloy | kubectl delete -f -
	kustomize build zarf/k8s/dev/database | kubectl delete -f -

dev-describe-replicaset:
	kubectl get rs
	kubectl describe rs --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP)

dev-events:
	kubectl get ev --sort-by metadata.creationTimestamp

dev-events-warn:
	kubectl get ev --field-selector type=Warning --sort-by metadata.creationTimestamp

dev-shell:
	kubectl exec --namespace=$(NAMESPACE) -it $(shell kubectl get pod --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP) -o jsonpath='{.items[0].metadata.name}') --container $(CLOUDCHAMBER_APP) -- /bin/sh

dev-auth-shell:
	kubectl exec --namespace=$(NAMESPACE) -it $(shell kubectl get pods --namespace=$(NAMESPACE) | grep auth | cut -c1-26) --container $(AUTH_APP) -- /bin/sh

dev-db-shell:
	kubectl exec --namespace=$(NAMESPACE) -it $(shell kubectl get pods --namespace=$(NAMESPACE) | grep database | cut -c1-10) -- /bin/sh

dev-database-restart:
	kubectl rollout restart statefulset database --namespace=$(NAMESPACE)

# ==============================================================================
# Docker Compose

compose-up:
	cd ./zarf/compose/ && docker compose -f docker_compose.yaml -p compose up -d

compose-build-up: build compose-up

compose-down:
	cd ./zarf/compose/ && docker compose -f docker_compose.yaml down

compose-logs:
	cd ./zarf/compose/ && docker compose -f docker_compose.yaml logs

# ==============================================================================
# C4 (Structurizr) — doc/architecture/c4/workspace.dsl

c4-up:
	docker pull $(C4_IMAGE)
	docker stop $(C4_CONTAINER) 2>/dev/null || true
	docker rm $(C4_CONTAINER) 2>/dev/null || true
	mkdir -p $(C4_DIR)/.structurizr
	docker run -d --name $(C4_CONTAINER) -u 0:0 \
		-p $(C4_PORT):8080 \
		-v $(CURDIR)/$(C4_DIR):/usr/local/structurizr \
		$(C4_IMAGE) local
	@echo "Structurizr: http://localhost:$(C4_PORT)"
	@echo "Allow ~15 seconds for Java to start listening."

c4-down:
	docker stop $(C4_CONTAINER)
	docker rm $(C4_CONTAINER)

c4-validate:
	docker run --rm \
		-v $(CURDIR)/$(C4_DIR):/usr/local/structurizr \
		$(C4_IMAGE) validate -w /usr/local/structurizr/workspace.dsl

# ==============================================================================
# Administration

migrate:
	export CLOUDCHAMBER_DB_HOST=localhost; go run api/tooling/admin/main.go migrate

seed: migrate
	export CLOUDCHAMBER_DB_HOST=localhost; go run api/tooling/admin/main.go seed

pgcli:
	pgcli postgresql://postgres:postgres@localhost

liveness:
	curl -i http://localhost:3000/v1/liveness

readiness:
	curl -i http://localhost:3000/v1/readiness

token-gen:
	export CLOUDCHAMBER_DB_HOST=localhost; go run api/tooling/admin/main.go gentoken 5cf37266-3473-4006-984f-9325122678b7 54bb2165-71e1-41a6-af3e-7da4a0e1e2c1

# ==============================================================================
# Metrics and Tracing

metrics-view-sc:
	expvarmon -ports="localhost:3010" -vars="build,requests,goroutines,errors,panics,mem:memstats.HeapAlloc,mem:memstats.HeapSys,mem:memstats.Sys"

metrics-view:
	expvarmon -ports="localhost:4020" -endpoint="/metrics" -vars="build,requests,goroutines,errors,panics,mem:memstats.HeapAlloc,mem:memstats.HeapSys,mem:memstats.Sys"

grafana:
	$(OPEN_CMD) http://localhost:3100/

statsviz:
	$(OPEN_CMD) http://localhost:3010/debug/statsviz

# ==============================================================================
# Running tests within the local computer

test-down:
	docker rm -f -v servicetest

test-r:
	CGO_ENABLED=1 go test -race -count=1 ./...

test-only:
	CGO_ENABLED=0 go test -count=1 ./...

fmt:
	goimports -w .

lint:
	CGO_ENABLED=0 go vet ./...
	staticcheck -checks=all ./...

vuln-check:
	govulncheck ./...

test: test-only lint vuln-check

test-race: test-r lint vuln-check

# ==============================================================================
# Hitting endpoints

token:
	curl -s \
	--user "admin@example.com:gophers" http://localhost:6000/v1/auth/token/54bb2165-71e1-41a6-af3e-7da4a0e1e2c1

# export TOKEN="COPY TOKEN STRING FROM LAST CALL"

###
# Use this command to export the TOKEN variable directly into your shell
# To do so, you have to run: `eval $(make export-token)`
###
export-token:
	@$(MAKE) token \
	| sed -n 's/.*"token":"\([^"]*\)".*/export TOKEN="\1"/p'

token-grpc:
	grpcurl -plaintext -d '{"kid":"54bb2165-71e1-41a6-af3e-7da4a0e1e2c1"}' \
      -H "Authorization: Basic YWRtaW5AZXhhbXBsZS5jb206Z29waGVycw==" \
      localhost:6001 auth.Auth/Token

users:
	curl -i \
	-H "Authorization: Bearer ${TOKEN}" "http://localhost:3000/v1/users?page=1&rows=2"

users-timeout:
	curl -i \
	--max-time 1 \
	-H "Authorization: Bearer ${TOKEN}" "http://localhost:3000/v1/users?page=1&rows=2"

load:
	hey -m GET -c 100 -n 1000 \
	-H "Authorization: Bearer ${TOKEN}" "http://localhost:3000/v1/users?page=1&rows=2"

otel-test:
	curl -i \
	-H "Traceparent: 00-918dd5ecf264712262b68cf2ef8b5239-896d90f23f69f006-01" \
	--user "admin@example.com:gophers" http://localhost:6000/v1/auth/token/54bb2165-71e1-41a6-af3e-7da4a0e1e2c1

# ==============================================================================
# Protobuf support

authapp-proto-gen:
	protoc --go_out=app/domain/grpcauthapp --go_opt=paths=source_relative \
		--go-grpc_out=app/domain/grpcauthapp --go-grpc_opt=paths=source_relative \
		--proto_path=app/domain/grpcauthapp \
		app/domain/grpcauthapp/authapp.proto

# ==============================================================================
# Modules support

deps-reset:
	git checkout -- go.mod
	go mod tidy
	go mod vendor

tidy:
	go mod tidy
	go mod vendor

deps-list:
	go list -m -u -mod=readonly all

deps-upgrade:
	go get -u -v ./...
	go mod tidy
	go mod vendor

deps-cleancache:
	go clean -modcache

list:
	go list -mod=mod all

# ==============================================================================
# Local run helpers

run-auth:
	go run api/services/auth/main.go | go run api/tooling/logfmt/main.go

run:
	go run api/services/cloudchamber/main.go | go run api/tooling/logfmt/main.go

run-help:
	go run api/services/cloudchamber/main.go --help | go run api/tooling/logfmt/main.go

curl:
	curl -i http://localhost:3000/v1/hack

curl-auth:
	curl -i -H "Authorization: Bearer ${TOKEN}" http://localhost:3000/v1/hackauth

load-hack:
	hey -m GET -c 100 -n 100000 "http://localhost:3000/v1/hack"

admin:
	go run api/tooling/admin/main.go

ready:
	curl -i http://localhost:3000/v1/readiness

live:
	curl -i http://localhost:3000/v1/liveness

curl-create:
	curl -i -X POST \
	-H "Authorization: Bearer ${TOKEN}" \
	-H 'Content-Type: application/json' \
	-d '{"name":"bill","email":"b@gmail.com","roles":["ADMIN"],"department":"ITO","password":"123","passwordConfirm":"123"}' \
	http://localhost:3000/v1/users

# ==============================================================================
# Talk commands

talk-up:
	kind create cluster \
		--image $(KIND) \
		--name $(KIND_CLUSTER) \
		--config zarf/k8s/dev/kind-config.yaml

	kubectl wait --timeout=120s --namespace=local-path-storage --for=condition=Available deployment/local-path-provisioner

	docker save $(POSTGRES) | docker exec -i $(KIND_CLUSTER)-control-plane ctr --namespace=k8s.io images import -

talk-load:
	kind load docker-image $(CLOUDCHAMBER_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(METRICS_IMAGE) --name $(KIND_CLUSTER) & \
	kind load docker-image $(AUTH_IMAGE) --name $(KIND_CLUSTER) & \
	wait;

talk-apply:
	kustomize build zarf/k8s/dev/database | kubectl apply -f -
	kubectl rollout status --namespace=$(NAMESPACE) --watch --timeout=120s sts/database

	kustomize build zarf/k8s/dev/auth | kubectl apply -f -
	kubectl wait pods --namespace=$(NAMESPACE) --selector app=$(AUTH_APP) --timeout=120s --for=condition=Ready

	kustomize build zarf/k8s/dev/cloudchamber | kubectl apply -f -
	kubectl wait pods --namespace=$(NAMESPACE) --selector app=$(CLOUDCHAMBER_APP) --timeout=120s --for=condition=Ready

talk-run: build talk-up talk-load talk-apply

talk-run-load:
	hey -m GET -c 10 -n 1000 -H "Authorization: Bearer ${TOKEN}" "http://localhost:3000/v1/users?page=1&rows=2"

talk-logs:
	kubectl logs --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP) --all-containers=true -f --tail=100 --max-log-requests=6

talk-logs-cpu:
	kubectl logs --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP) --all-containers=true -f --tail=100 --max-log-requests=6 | grep SCHED

talk-logs-mem:
	kubectl logs --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP) --all-containers=true -f --tail=100 --max-log-requests=6 | grep "ms clock"

talk-describe:
	kubectl describe pod --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP)

talk-describe-min:
	kubectl describe pod --namespace=$(NAMESPACE) -l app=$(CLOUDCHAMBER_APP) | grep -i -A 21 '  cloudchamber:' | sed -n '1p;3p;11,16p;18,22p'

talk-metrics:
	expvarmon -ports="localhost:4000" -vars="build,requests,goroutines,errors,panics,mem:memstats.HeapAlloc,mem:memstats.HeapSys,mem:memstats.Sys"

# ==============================================================================
# Admin Frontend

ADMIN_FRONTEND_PREFIX := ./api/frontends/admin

write-token-to-env:
	echo "VITE_SERVICE_API=http://localhost:3000/v1" > ${ADMIN_FRONTEND_PREFIX}/.env
	make token | grep -o '"ey.*"' | awk '{print "VITE_SERVICE_TOKEN="$$1}' >> ${ADMIN_FRONTEND_PREFIX}/.env

admin-gui-install:
	pnpm -C ${ADMIN_FRONTEND_PREFIX} install

admin-gui-update:
	pnpm -C ${ADMIN_FRONTEND_PREFIX} update --latest

admin-gui-dev: admin-gui-install
	pnpm -C ${ADMIN_FRONTEND_PREFIX} run dev

admin-gui-build: admin-gui-install
	pnpm -C ${ADMIN_FRONTEND_PREFIX} run build

admin-gui-start-build: admin-gui-build
	pnpm -C ${ADMIN_FRONTEND_PREFIX} run preview

admin-gui-run: write-token-to-env admin-gui-start-build

# ==============================================================================
# Bubble Frontend

BUBBLE_FRONTEND_PREFIX := ./api/frontends/bubble

bubble-write-env:
	echo "VITE_CLOUDCHAMBER_API_BASE=http://localhost:3000" > ${BUBBLE_FRONTEND_PREFIX}/.env
	echo "VITE_AUTH_API_BASE=http://127.0.0.1:6100" >> ${BUBBLE_FRONTEND_PREFIX}/.env
	echo "VITE_TUSD_ENDPOINT=http://localhost:8180/files/" >> ${BUBBLE_FRONTEND_PREFIX}/.env
	echo "VITE_ARTIFACTS_BUCKET=cloudchamber-artifacts" >> ${BUBBLE_FRONTEND_PREFIX}/.env

bubble-gui-install:
	pnpm -C ${BUBBLE_FRONTEND_PREFIX} install

bubble-gui-update:
	pnpm -C ${BUBBLE_FRONTEND_PREFIX} update --latest

bubble-gui-dev: bubble-gui-install
	pnpm -C ${BUBBLE_FRONTEND_PREFIX} run dev

bubble-gui-build: bubble-gui-install
	pnpm -C ${BUBBLE_FRONTEND_PREFIX} run build

bubble-gui-start-build: bubble-gui-build
	pnpm -C ${BUBBLE_FRONTEND_PREFIX} run preview

bubble-gui-run: bubble-write-env bubble-gui-start-build

# ==============================================================================
# Help command
help:
	@echo "Usage: make <command>"
	@echo ""
	@echo "Commands:"
	@echo "  dev-gotooling           Install Go tooling"
	@echo "  dev-brew                Install brew dependencies"
	@echo "  dev-docker              Pull Docker images"
	@echo "  build                   Build all the containers"
	@echo "  cloudchamber                   Build the cloudchamber container"
	@echo "  metrics                 Build the metrics container"
	@echo "  auth                    Build the auth container"
	@echo "  dev-up                  Start the KIND cluster"
	@echo "  dev-down                Stop the KIND cluster"
	@echo "  dev-status-all          Show the status of the KIND cluster"
	@echo "  dev-status              Show the status of the pods"
	@echo "  dev-load                Load the containers into KIND"
	@echo "  dev-apply               Apply the manifests to KIND"
	@echo "  dev-restart             Restart the deployments"
	@echo "  dev-restart-workers     Restart the pipeline workers"
	@echo "  dev-run              	 Build, up, load, and apply the deployments"
	@echo "  dev-update              Build, load, and restart the deployments"
	@echo "  dev-update-apply        Build, load, and apply the deployments"
	@echo "  dev-logs                Show the logs for the cloudchamber service"
	@echo "  dev-logs-auth           Show the logs for the auth service"
	@echo "  dev-logs-init           Show the logs for the init container"
	@echo "  dev-describe-node       Show the node details"
	@echo "  dev-describe-deployment Show the deployment details"
	@echo "  dev-describe-cloudchamber      Show the cloudchamber pod details"
	@echo "  dev-describe-auth       Show the auth pod details"
	@echo "  dev-describe-database   Show the database pod details"
	@echo "  dev-describe-grafana    Show the grafana pod details"
	@echo "  dev-logs-db             Show the logs for the database service"
	@echo "  dev-logs-grafana        Show the logs for the grafana service"
	@echo "  dev-logs-tempo          Show the logs for the tempo service"
	@echo "  dev-logs-loki           Show the logs for the loki service"
	@echo "  dev-logs-alloy          Show the logs for the alloy service"
	@echo "  dev-logs-litellm        Show the logs for the litellm proxy"
	@echo "  dev-logs-langfuse       Show the logs for langfuse web and worker"
	@echo "  dev-services-delete     Delete all"
	@echo "  dev-up-registry         Start KIND with local registry"
	@echo "  dev-down-registry       Stop KIND and local registry"
	@echo "  tilt-up                 Start Tilt"
	@echo "  tilt-up-hud             Start Tilt with HUD"
	@echo "  tilt-down               Stop Tilt"
	@echo "  tilt-clean              Stop Tilt and delete namespaces"
	@echo "  tilt-logs               Show logs for a Tilt service"
	@echo "  chart-install           Install a Helm chart"
	@echo "  chart-upgrade           Upgrade a Helm chart"
	@echo "  chart-uninstall         Uninstall a Helm chart"
	@echo "  chart-template          Render a Helm chart"
	@echo "  chart-lint              Lint a Helm chart"
	@echo "  c4-up                   Start Structurizr (C4 diagrams)"
	@echo "  c4-down                 Stop Structurizr"
	@echo "  c4-validate             Validate workspace.dsl (Docker)"

# ==============================================================================
# ==============================================================================
# Development Workflow (Tilt)
# ==============================================================================

# Start local development with hot reload
tilt-up:
	tilt up

# Start Tilt with HUD
tilt-up-hud:
	tilt up --hud=true

# Stop Tilt
tilt-down:
	tilt down

# Clean up everything
tilt-clean:
	tilt down --delete-namespaces

# View Tilt logs for a specific service
tilt-logs:
	@echo "Usage: make tilt-logs SERVICE=cloudchamber"
	@if [ -z "$(SERVICE)" ]; then \
		echo "Error: SERVICE required"; \
		echo "Example: make tilt-logs SERVICE=cloudchamber"; \
		exit 1; \
	fi
	tilt logs $(SERVICE)

# ==============================================================================
# Individual Chart Deployment (Production)
# ==============================================================================

# Deploy individual chart
# Usage: make chart-install CHART=cloudchamber ENV=prod
chart-install:
	@if [ -z "$(CHART)" ]; then \
		echo "Error: CHART required"; \
		echo "Example: make chart-install CHART=cloudchamber ENV=prod"; \
		exit 1; \
	fi
	helm install $(CHART) ./zarf/helm/charts/$(CHART) \
		--namespace $(NAMESPACE) \
		--create-namespace \
		--values ./zarf/helm/charts/$(CHART)/values-$(ENV).yaml \
		--wait \
		--timeout 10m

# Upgrade individual chart
chart-upgrade:
	@if [ -z "$(CHART)" ]; then \
		echo "Error: CHART required"; \
		echo "Example: make chart-upgrade CHART=cloudchamber ENV=prod"; \
		exit 1; \
	fi
	helm upgrade $(CHART) ./zarf/helm/charts/$(CHART) \
		--namespace $(NAMESPACE) \
		--values ./zarf/helm/charts/$(CHART)/values-$(ENV).yaml \
		--wait \
		--timeout 10m

# Uninstall individual chart
chart-uninstall:
	@if [ -z "$(CHART)" ]; then \
		echo "Error: CHART required"; \
		echo "Example: make chart-uninstall CHART=cloudchamber"; \
		exit 1; \
	fi
	helm uninstall $(CHART) --namespace $(NAMESPACE) --ignore-not-found

# Template individual chart (debug)
chart-template:
	@if [ -z "$(CHART)" ]; then \
		echo "Error: CHART required"; \
		echo "Example: make chart-template CHART=cloudchamber ENV=dev"; \
		exit 1; \
	fi
	helm template $(CHART) ./zarf/helm/charts/$(CHART) \
		--values ./zarf/helm/charts/$(CHART)/values-$(ENV).yaml \
		--debug

# Lint individual chart
chart-lint:
	@if [ -z "$(CHART)" ]; then \
		echo "Error: CHART required"; \
		echo "Example: make chart-lint CHART=cloudchamber"; \
		exit 1; \
	fi
	helm lint ./zarf/helm/charts/$(CHART)
