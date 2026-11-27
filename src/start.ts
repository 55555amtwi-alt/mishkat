import { createStart } from '@tanstack/react-start';

// No legacy error-response middleware. Start handles RPC and HTTP errors separately.
export const startInstance = createStart(() => ({}));
