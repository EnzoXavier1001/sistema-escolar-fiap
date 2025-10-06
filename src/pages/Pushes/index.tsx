import { CONFIG } from 'src/config-global';

import { PushesView } from 'src/sections/pushes/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Lista de envios - ${CONFIG.appName}`}</title>

      <PushesView />
    </>
  );
}
