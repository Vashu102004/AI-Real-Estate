import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import {
    MapPin,
    BedDouble,
    Bath,
    Maximize2,
    ArrowLeft,
} from 'lucide-react';

export default function PropertyDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const property = DEMO_PROPERTIES.find(
        (item) => item.id === id
    );

    if (!property) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <h1 className="text-2xl font-bold">Property Not Found</h1>
                <button
                    onClick={() => navigate('/properties')}
                    className="mt-4 rounded-xl bg-brand-600 px-5 py-3 text-white"
                >
                    Back to Properties
                </button>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-surface-50">
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">

                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 flex items-center gap-2 font-semibold text-ink-700"
                >
                    <ArrowLeft size={18} />
                    Back
                </button>

                <div className="overflow-hidden rounded-2xl bg-white shadow-soft">

                    <img
                        src={property.image}
                        alt={property.title}
                        className="h-[300px] w-full object-cover sm:h-[450px]"
                    />

                    <div className="p-6">

                        <p className="text-3xl font-extrabold text-brand-700">
                            {property.priceFormatted}
                        </p>

                        <h1 className="mt-3 text-2xl font-bold text-ink-900">
                            {property.title}
                        </h1>

                        <p className="mt-3 flex items-center gap-2 text-ink-500">
                            <MapPin size={18} />
                            {property.locality}, {property.city}
                        </p>

                        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">

                            <div className="rounded-xl bg-surface-50 p-4">
                                <Maximize2 size={20} />
                                <p className="mt-2 font-bold">{property.area} {property.areaUnit}</p>
                                <p className="text-xs text-ink-500">Area</p>
                            </div>

                            {property.bedrooms && (
                                <div className="rounded-xl bg-surface-50 p-4">
                                    <BedDouble size={20} />
                                    <p className="mt-2 font-bold">{property.bedrooms}</p>
                                    <p className="text-xs text-ink-500">Bedrooms</p>
                                </div>
                            )}

                            {property.bathrooms && (
                                <div className="rounded-xl bg-surface-50 p-4">
                                    <Bath size={20} />
                                    <p className="mt-2 font-bold">{property.bathrooms}</p>
                                    <p className="text-xs text-ink-500">Bathrooms</p>
                                </div>
                            )}

                        </div>

                    </div>
                </div>

            </section>
        </main>
    );
}