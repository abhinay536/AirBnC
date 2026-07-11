'use client';

import Modal from "./Modal";
import { useState } from "react";
import { useRouter } from "next/navigation";
import useSearchModal from "@/app/hooks/useSearchModal";
import CustomButton from "../forms/CustomButton";
import { DateRangePicker, RangeKeyDict, Range } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

const SearchModal = () => {
    const searchModal = useSearchModal();
    const router = useRouter();

    const [city, setCity] = useState("");
    const [guests, setGuests] = useState("1");
    const [dateRange, setDateRange] = useState<Range>({
        startDate: new Date(),
        endDate: new Date(),
        key: 'selection'
    });

    const handleSelect = (ranges: RangeKeyDict) => {
        setDateRange(ranges.selection);
    }

    const submitSearch = () => {
        const query: any = {};
        if (city) query.city = city;
        if (guests) query.guests = guests;
        if (dateRange.startDate) query.checkIn = dateRange.startDate.toISOString();
        if (dateRange.endDate) query.checkOut = dateRange.endDate.toISOString();

        const queryString = new URLSearchParams(query).toString();
        router.push('/?' + queryString);
        searchModal.close();
    }

    const content = (
        <>
            <h2 className="mb-6 text-2xl">Search for your next stay</h2>

            <div className="space-y-4">
                <input 
                    onChange={(e) => setCity(e.target.value)} 
                    placeholder="Where are you going?" 
                    type="text" 
                    className="w-full h-[54px] px-4 border border-gray-300 rounded-xl" 
                />

                <input 
                    onChange={(e) => setGuests(e.target.value)} 
                    placeholder="How many guests?" 
                    type="number" 
                    min="1"
                    className="w-full h-[54px] px-4 border border-gray-300 rounded-xl" 
                />

                <div className="border border-gray-300 rounded-xl p-4 overflow-x-auto">
                    <DateRangePicker
                        ranges={[dateRange]}
                        onChange={handleSelect}
                        minDate={new Date()}
                        rangeColors={['#ff385c']}
                    />
                </div>

                <CustomButton label="Search" onClick={submitSearch} />
            </div>
        </>
    );

    return (
        <Modal
            isOpen={searchModal.isOpen}
            close={searchModal.close}
            label="Search"
            content={content} 
        />
    )
}

export default SearchModal;
