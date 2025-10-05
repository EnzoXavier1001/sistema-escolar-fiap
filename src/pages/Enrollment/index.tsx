import { CONFIG } from 'src/config-global';

import { EnrollmentView } from 'src/sections/enrollment/view';

export default function Page() {
  return (
    <>
      <title>{`Matrículas - ${CONFIG.appName}`}</title>

      <EnrollmentView />
    </>
  );
}
