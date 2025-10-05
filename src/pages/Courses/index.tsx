import { CONFIG } from 'src/config-global';

import { CourseView } from 'src/sections/course/view';


// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Cursos - ${CONFIG.appName}`}</title>

      <CourseView />
    </>
  );
}
