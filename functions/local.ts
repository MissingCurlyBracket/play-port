import * as handlers from './handler.ts';
import { createLocalServer } from './localServer.ts';

const port = 3000;

createLocalServer(handlers).listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});
