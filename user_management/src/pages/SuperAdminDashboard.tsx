import { useEffect } from "react";
import Navbar from "../components/Navbar";
import CreateAdminForm from "../components/CreateAdminForm";
import {useAppDispatch,useAppSelector} from "../app/hooks";
import { getAllAdmins } from "../feature/admin/adminSlice";

function SuperAdminDashboard() {

    const dispatch = useAppDispatch();

    const {
        admins,
        pagination,
        loading,
        error
    } = useAppSelector((state) => state.admin);

    useEffect(() => {
        dispatch(getAllAdmins());
    }, [dispatch]);

    return (
        <div className="min-h-screen bg-gray-100">

            <Navbar />

            <div className="p-8">

                <h1 className="text-3xl font-bold">
                    Super Admin Dashboard
                </h1>

                <p className="mt-2 text-gray-600">
                    Manage all administrators.
                </p>
                <CreateAdminForm />

                <div className="mt-6 bg-white rounded-lg shadow p-6">

                    <div className="flex justify-between items-center mb-5">

                        <h2 className="text-xl font-bold">
                            All Administrators
                        </h2>

                        <span className="text-gray-600">
                            Total: {pagination?.total ?? 0}
                        </span>

                    </div>

                    {loading && (
                        <p className="text-gray-500">
                            Loading administrators...
                        </p>
                    )}

                    {error && (
                        <p className="text-red-600 mb-4">
                            {error}
                        </p>
                    )}

                    {!loading && !error && admins.length === 0 && (
                        <p className="text-gray-500">
                            No administrators found.
                        </p>
                    )}

                    {!loading && !error && admins.length > 0 && (

                        <div className="overflow-x-auto">

                            <table className="w-full border-collapse">

                                <thead className="bg-gray-100">

                                    <tr>
                                        <th className="border p-3 text-left">
                                            ID
                                        </th>

                                        <th className="border p-3 text-left">
                                            Name
                                        </th>

                                        <th className="border p-3 text-left">
                                            Email
                                        </th>

                                        <th className="border p-3 text-left">
                                            Role
                                        </th>

                                        <th className="border p-3 text-left">
                                            Status
                                        </th>

                                        <th className="border p-3 text-left">
                                            Verified
                                        </th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {admins.map((admin) => (

                                        <tr
                                            key={admin.id}
                                            className="hover:bg-gray-50"
                                        >

                                            <td className="border p-3">
                                                {admin.id}
                                            </td>

                                            <td className="border p-3">
                                                {admin.name}
                                            </td>

                                            <td className="border p-3">
                                                {admin.email}
                                            </td>

                                            <td className="border p-3">
                                                {admin.role}
                                            </td>

                                            <td className="border p-3">

                                                <span className={
                                                    admin.isActive
                                                        ? "text-green-600"
                                                        : "text-red-600"
                                                }>
                                                    {admin.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>

                                            </td>

                                            <td className="border p-3">
                                                {admin.isVerified
                                                    ? "Yes"
                                                    : "No"}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}

export default SuperAdminDashboard;