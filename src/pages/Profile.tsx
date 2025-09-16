import React from "react";
import ProfileMain from "@/components/Profile/ProfileMain"
import Layout from "@/shared/Layout"

const Profile: React.FC = () => {
    return (
        <Layout>
            <div className="p-8 absolute bg-[#F8F9FA]">
                <ProfileMain/>
            </div>
        </Layout>
    )
}

export default Profile;
