import { CONFIG } from 'src/config-global';

import { UserView } from 'src/sections/user/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Estudantes - ${CONFIG.appName}`}</title>

      <UserView />
    </>
  );
}
