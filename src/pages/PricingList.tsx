import React, {useEffect, useState} from "react";
import Layout from "@/shared/Layout";
import {api} from "@/api/api";
import useAuth from "@/hooks/useAuth";
import TableView from "@/components/PricingList/TableView";

const PricingList: React.FC = () => {
    const [list, setList] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const {user} = useAuth();

    const getPricing = async () => {
        try {
            setIsLoading(true);
            const {
                status: apiStatus,
                data: apiData
            } = await api.get(api.endpoints.pricing.getAllPrice + `/${user.client_branch_id}`, {});
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    setList(data);
                }
            }
        } catch (e) {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        void (async () => {
            await getPricing()
        })();

    }, []);

    return (
        <Layout isLoading={isLoading}>
            <div className="items-center pt-[10px]">
                <TableView list={list}/>
            </div>
        </Layout>
    )

}

export default PricingList;
