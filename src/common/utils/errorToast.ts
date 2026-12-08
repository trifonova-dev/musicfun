import {toast} from "react-toastify";

export const errorToast = (errorMessage: string, errorDetails?: unknown) => {
    toast(errorMessage, {theme: 'colored', type: 'error'})

    if (errorMessage) {
        console.error(`${errorMessage}\n`, errorDetails)
    }
}