import { request } from "./http.js";

export function getProducts(filters, token, notify) {
  return request("/product/pagination", { body: filters, token, notify });
}

export function getProduct(id, token, notify) {
  return request("/product/detail", { body: { id: Number(id) }, token, notify });
}

export function saveProduct(product, token, notify) {
  return request("/product/upsert", { body: product, token, notify });
}

export function deleteProduct(id, token, notify) {
  return request("/product/delete", { method: "DELETE", body: { id: Number(id) }, token, notify });
}
