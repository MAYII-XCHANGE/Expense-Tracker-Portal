import { toast } from "react-hot-toast";

const toaster = {
  promise: toast.promise,
  success: toast.success,
  error: toast.error,
  info: toast,
};

export default toaster;
