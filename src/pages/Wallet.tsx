import React, {useEffect, useState} from "react";
import Layout from "@/shared/Layout";
import arrowUpTiltedIcon from "../assets/svg/arrow-down-circle.svg";
import arrowDownTiltedIcon from "../assets/svg/arrow-down-circles.svg";
import {ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Title, Tooltip} from "chart.js";
import CreditUsage from "@/components/Wallet/CreditUsage";

import AddCreditsModal from "@/components/Wallet/AddCreditsModal";
import {api} from "@/api/api";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import useAuth from "@/hooks/useAuth";
import {isNum, isStr} from "@/utils/utils";
import useRazorpay from "@/hooks/userRazorPay";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

interface PaymentResponse {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
    amount: number;
}

interface CreditProps {
    wallet_balance: number;
    credit: number;
    deduct: number;
}

const Wallet = () => {
    const {Razorpay} = useRazorpay();
    const {user} = useAuth();
    const [amount, setAmount] = useState(0);
    const [credit, setCredit] = useState<CreditProps>({
        wallet_balance: 0,
        credit: 0,
        deduct: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [show, setShow] = useState(false);

    const createOrder = async (value: number) => {
        try {
            const params = { amount: value };
            const headers = { "Content-Type": "application/json" };

            const { status: apiStatus, data: apiData } = await api.post(api.endpoints.wallet.createOrder, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                const { statusCode, data } = apiData;
                if (statusCode === 200) {
                    return data;
                }
                return null;
            } else {
                showErrorToast("Something went wrong, please try again later");
                return null;
            }
        } catch (e) {
            showErrorToast("Something went wrong, please try again later");
            return null;
        }
    }

    const handlePayment = async () => {
        if (!isNum(amount)) {
            showErrorToast("Invalid amount entered");
            return;
        }
        const order = await createOrder(amount);
        if (order === undefined || order === null) {
            showErrorToast("Invalid order generated");
            return;
        }
        if (!isStr(order?.id)) {
            showErrorToast("Invalid order number");
            return;
        }

        if (!order?.amount) {
            showErrorToast("Invalid order amount");
            return;
        }

        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY,
            amount: order?.amount?.toString(),
            currency: "INR",
            name: "SLT Technocrats Private Limited",
            description: "Smaro Credit Balance",
            order_id: order.id,
            image: "https://smaro.app/assets/Smaro-logo-full%202-BFe3JUnQ.svg",
            handler: async function (response: {
                razorpay_payment_id: string;
                razorpay_order_id: string;
                razorpay_signature: string;
            }) {
                const params = {
                    ...response,
                    amount: order.amount / 100
                }
                await addCredits(params)
            },
            prefill: {
                name: user?.name,
                email: user?.email,
                contact: user?.mobile,
            },
            notes: {
                address: "Flat no 202, 2nd Floor, Udaya Royal Crest, KothaGuda, 500084",
            },
            theme: {
                color: "#6e15d5",
            },
        };

        const razorpay = new Razorpay(options);

        razorpay.on("payment.failed", function (response) {
            showErrorToast("Payment failed with reason - \n" + response.error.description);
        });
        razorpay.open();
    }

    const addCredits = async (params: PaymentResponse) => {
        if (!user.client_branch_id) {
            showErrorToast("Please enter valid branch id");
            return;
        }
        if (!params.amount) {
            showErrorToast("Please enter valid amount");
            return;
        }
        try {
            const headers = { "Content-Type": "application/json" };
            setIsLoading(true);
            const { status: apiStatus, data: apiData } = await api.post(api.endpoints.wallet.create, JSON.stringify({
                client_branch_id: user.client_branch_id,
                client_id: user.client_id,
                points_credited: params.amount,
                order_id: params.razorpay_order_id,
                transaction_id: params.razorpay_payment_id,
                payment_type: "online",
                payment_status: "Paid",
            }), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const { message, statusCode } = apiData;
                if (statusCode === 200) {
                    await getCreditBalance(user.client_branch_id);
                    showSuccessToast(message);
                    setShow(false);
                } else {
                    showErrorToast(message);
                }
            }
        } catch (e) {
            setIsLoading(false);
            console.log(e)
        }
    }

    const getCreditBalance = async (branchId: number) => {
        if (!branchId) {
            showErrorToast("Please enter valid branch id");
            return;
        }
        try {
            setIsLoading(true);
            const { status: apiStatus, data: apiData } = await api.get(api.endpoints.wallet.balance + "/" + branchId, {});
            if (apiStatus === 200) {
                setIsLoading(false);
                const { message, statusCode, data } = apiData;
                if (statusCode === 200) {
                    setCredit(data);
                } else {
                    showErrorToast(message);
                }
            }
        } catch (e) {
            setIsLoading(false);
            console.log(e);
        }
    }

    useEffect(() => {
        if (isNum(user.client_branch_id)) {
            void (async () => {
                await getCreditBalance(user.client_branch_id);
            })();
        }
    }, [user.client_branch_id]);

    return (
        <Layout isLoading={isLoading}>
            <div className="px-4 lg:px-8 lg:px-10 py-5 w-full">
                <div className="flex flex-col lg:flex-row items-center justify-between">
                    <h1 className="text-xl lg:text-2xl font-semibold text-[#54595E]">Smaro Subscriptions</h1>
                    <button onClick={() => setShow(true)}
                            className="mt-4 lg:mt-0 text-base font-semibold leading-[18px] w-full lg:w-auto px-4 py-2 lg:px-[1.5rem] lg:py-4 text-white rounded-[6px] bg-[#0D6EFD]">
                        Add Credits
                    </button>
                </div>
                <div className="w-full mt-10 flex flex-col lg:flex-row flex-wrap justify-between gap-4">
                    <CurrentCredit credit={credit}/>
                    <div className="w-full lg:w-[30%] flex flex-col gap-y-4">
                        <Box icon={arrowUpTiltedIcon} label="Credit" price={`${credit.credit}`}/>
                        <Box icon={arrowDownTiltedIcon} label="Debit" price={`${credit.deduct}`}/>
                    </div>
                    <CreditUsage/>
                </div>
            </div>
            {
                show && <AddCreditsModal value={amount} setValue={setAmount} show={show} setShow={setShow}
                                         onSubmit={handlePayment}/>
            }
        </Layout>
    )
}

export default Wallet;

interface CurrentCreditProps {
    credit: CreditProps;
}

const CurrentCredit: React.FC<CurrentCreditProps> = ({credit}) => {
    return (
        <div className="w-full lg:w-[65%] h-auto lg:h-[15.938rem] bg-[#0D6EFD] rounded-[14px] flex flex-col justify-center p-5 lg:pl-20">
            <p className="text-lg lg:text-[28px] font-bold text-white">Current Credit</p>
            <h1 className="text-4xl lg:text-5xl font-normal text-white">₹ {credit.wallet_balance}</h1>
        </div>
    )
}

const Box = ({icon, label, price}: { icon: string, label: string, price: string }) => {
    return (
        <div style={{boxShadow: "0px 1px 4px 0px #0000001A"}}
             className="w-full bg-white pl-5 gap-x-4 rounded-[14px] flex items-center h-auto lg:h-[7.75rem] py-4 lg:py-0">
            <img src={icon} alt=""/>
            <div>
                <p className="text-base lg:text-[18px] font-normal">{label}</p>
                <h1 className="text-lg lg:text-[24px] font-semibold">₹{price}</h1>
            </div>
        </div>
    )
}
