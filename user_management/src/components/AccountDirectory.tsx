import type { ReactNode } from "react";

type Account = {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
    isVerified: boolean;
};

export default function AccountDirectory<T extends Account>({ accounts, actions }: {
    accounts: T[];
    actions: (account: T) => ReactNode;
}) {
    return (
        <table className="workspace-table account-directory" role="table">
            <thead role="rowgroup">
                <tr role="row">
                    {["Account", "Status", "Verification", "Actions"].map(label =>
                        <th key={label} scope="col" className="p-3">{label}</th>
                    )}
                </tr>
            </thead>
            <tbody role="rowgroup">
                {accounts.map(account => (
                    <tr key={account.id} role="row">
                        <th scope="row" role="rowheader" className="directory-account">
                            <strong>{account.name}</strong>
                            <span>{account.email}</span>
                            <span className="directory-id">ID {account.id}</span>
                        </th>
                        <td role="cell" className="directory-status">
                            <span className={account.isActive ? "status-tag active" : "status-tag inactive"}>
                                {account.isActive ? "Active" : "Inactive"}
                            </span>
                        </td>
                        <td role="cell" className="directory-verification">
                            {account.isVerified ? "Verified" : "Unverified"}
                        </td>
                        <td role="cell" className="directory-actions">{actions(account)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
