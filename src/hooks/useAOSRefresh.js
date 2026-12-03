import { useEffect } from "react";
import AOS from "aos";

const useAOSRefresh = (refreshKey) => {
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => AOS.refreshHard());
    return () => window.cancelAnimationFrame(frame);
  }, [refreshKey]);
};

export default useAOSRefresh;
