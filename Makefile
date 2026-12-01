NAMESPACE ?= part-tracker
IMAGE     ?= part-tracker-web:1.0

.PHONY: image push apply deploy

image:
	docker build -t $(IMAGE) .

# Only needed when the cluster pulls from a registry (IMAGE must then include the registry path).
push:
	docker push $(IMAGE)

# Render with kustomize, swap in $(IMAGE), apply. Needs the backend Service in the same namespace.
apply:
	kubectl kustomize k8s | sed 's#image: part-tracker-web:1.0#image: $(IMAGE)#' | kubectl apply -n $(NAMESPACE) -f -
	kubectl rollout status deploy/part-tracker-web -n $(NAMESPACE)

deploy: image apply
