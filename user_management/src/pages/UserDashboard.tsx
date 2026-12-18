import Navbar from "../components/Navbar";
import { useAppSelector } from "../app/hooks";

export default function UserDashboard() {
    const user = useAppSelector(state => state.auth.user);

    return (
        <div className="workspace-layout">
            <Navbar />
            <main className="workspace-content">
                <header className="workspace-heading">
                    <div><h1>My account</h1><p>View the details associated with your sign-in.</p></div>
                </header>
                <section className="workspace-card account-card" aria-labelledby="account-details">
                    <h2 id="account-details">Account details</h2>
                    <dl>
                        {user?.name && <div><dt>Name</dt><dd>{user.name}</dd></div>}
                        <div><dt>Email address</dt><dd>{user?.email}</dd></div>
                        <div><dt>Account ID</dt><dd>{user?.id}</dd></div>
                        <div><dt>Account role</dt><dd>Regular user</dd></div>
                    </dl>
                </section>
            </main>
        </div>
    );
}
