import type { NextFunction, Request, Response } from 'express';
import { ApiError, createApiClient } from './api-client';

/**
 * Server-to-server calls from Express with the same typed client.
 * Upstream failures map to the right status for your own clients.
 */
const billing = createApiClient({
  baseUrl: process.env.BILLING_API_URL!,
  timeoutMs: 3_000,
  getHeaders: () => ({ Authorization: `Bearer ${process.env.BILLING_API_KEY}` }),
});

interface Invoice {
  id: string;
  total: number;
}

export async function listInvoices(req: Request, res: Response, next: NextFunction) {
  const result = await billing.get<Invoice[]>('/invoices', { query: { customer: req.params.customerId } });
  if (result.ok) return res.json(result.data);

  const { error } = result;
  if (error.kind === 'timeout') return res.status(504).json({ title: 'Gateway Timeout', status: 504 });
  if (error.kind === 'http' && error.status === 404) return res.status(404).json({ title: 'Not Found', status: 404 });
  next(error satisfies ApiError);
}
