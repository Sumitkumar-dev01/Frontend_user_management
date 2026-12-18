import { useState } from "react";
import type { InputHTMLAttributes } from "react";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
    id: string;
    label: string;
}

export default function PasswordField({ label, id, ...input }: Props) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            <div className="password-control">
                <input {...input} id={id} type={visible ? "text" : "password"} />
                <button type="button" aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
                    aria-controls={id} onClick={() => setVisible(current => !current)}>
                    {visible ? "Hide" : "Show"}
                </button>
            </div>
        </div>
    );
}
