import { toast } from "react-toastify";

export const notifySuccess = (msg, opts = {}) =>
  toast.success(msg, { toastId: "success-" + msg, ...opts });

export const notifyError = (msg, opts = {}) =>
  toast.error(msg, { toastId: "error-" + msg, ...opts });

/** Toast kapanana kadar bekler (autoClose dolunca veya kullanıcı kapatınca) */
export const notifySuccessAndWait = (msg, autoClose = 3000, opts = {}) =>
  new Promise((resolve) => {
    toast.success(msg, {
      autoClose,
      onClose: resolve, // kapanınca resolve
      closeOnClick: false, // yanlışlıkla tıklayıp erkenden kapanmasın istiyorsan
      ...opts,
    });
  });
