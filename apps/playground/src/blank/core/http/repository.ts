import type { AxiosInstance, AxiosRequestConfig } from "axios";

import { http } from "./client";

/**
 * A base de todo repository: a comunicação com o backend de um recurso
 * (`/orders`). Os métodos devolvem só os dados, numa promise; a falha rejeita
 * com `HttpError`.
 *
 * @example
 * class OrderRepository extends Repository {
 *   constructor() { super("/orders"); }
 *   list(): Promise<Order[]> { return this.get(); }
 *   find(id: string): Promise<Order> { return this.get(id); }
 * }
 * export const orderRepository = new OrderRepository();
 */
export abstract class Repository {
  protected constructor(
    private readonly resource: string,
    private readonly client: AxiosInstance = http,
  ) {}

  protected async get<T>(path = "", config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(this.url(path), config);
    return response.data;
  }

  protected async post<T, Body = unknown>(
    path = "",
    body?: Body,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.post<T>(this.url(path), body, config);
    return response.data;
  }

  protected async put<T, Body = unknown>(
    path = "",
    body?: Body,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.put<T>(this.url(path), body, config);
    return response.data;
  }

  protected async patch<T, Body = unknown>(
    path = "",
    body?: Body,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.patch<T>(this.url(path), body, config);
    return response.data;
  }

  protected async delete<T = void>(path = "", config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(this.url(path), config);
    return response.data;
  }

  // `"42"` vira `/orders/42`; vazio fica no próprio recurso.
  private url(path: string): string {
    return path ? `${this.resource}/${path}` : this.resource;
  }
}
