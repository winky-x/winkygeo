import { AgentProgressUpdate } from '../types/osint';

/**
 * Formats data into a standard Server-Sent Events (SSE) data frame.
 */
export function formatSSE(event: string, data: any): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/**
 * Creates an SSE stream encoder for Next.js responses.
 */
export function createSSEStream() {
  const encoder = new TextEncoder();
  let controller: ReadableStreamDefaultController | null = null;

  const stream = new ReadableStream({
    start(c) {
      controller = c;
    },
  });

  const sendEvent = (event: string, data: any) => {
    if (controller) {
      try {
        controller.enqueue(encoder.encode(formatSSE(event, data)));
      } catch (e) {
        console.error('SSE enqueue error:', e);
      }
    }
  };

  const sendAgentUpdate = (update: AgentProgressUpdate) => {
    sendEvent('agent-update', update);
  };

  const close = () => {
    if (controller) {
      try {
        controller.close();
      } catch (e) {
        // stream already closed
      }
    }
  };

  return { stream, sendEvent, sendAgentUpdate, close };
}
