import { notifications } from "@mantine/notifications";
import { IconAlertTriangle, IconCheck, IconX } from "@tabler/icons-react";
import { parseErrorMessage } from "./errorMessage";

export function notifySuccess(message: string, title = "Éxito") {
  notifications.show({
    title,
    message,
    color: "green",
    icon: <IconCheck size={18} />,
    autoClose: 4000,
    withBorder: true,
  });
}

/** Acepta el error tal cual: muestra el mensaje del backend, con saltos de linea. */
export function notifyError(error: unknown, title = "Error") {
  notifications.show({
    title,
    message: parseErrorMessage(error),
    color: "red",
    icon: <IconX size={18} />,
    // Los errores no se cierran solos: el usuario tiene que llegar a leerlos.
    autoClose: false,
    withBorder: true,
    style: { whiteSpace: "pre-line" },
  });
}

export function notifyWarning(message: string, title = "Atención") {
  notifications.show({
    title,
    message,
    color: "yellow",
    icon: <IconAlertTriangle size={18} />,
    autoClose: 5000,
    withBorder: true,
  });
}
