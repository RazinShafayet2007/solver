import React from "react";
import type { AnswerData } from "../../types";



interface AnswerStateProps {
    data: AnswerData;

}

const AnswerState: React.FC<AnswerStateProps> = ({ data }) => {
    if (!data) return null;

    const safeFormatString = (text: any, fallback: string = "Not Provided") => {
        if (typeof text === "string") {
            const cleanedText = text.replace(/^\d+:\s*/gm, '');
            return cleanedText.replace(/\n/g, '<br>');
        }
        return fallback;
    }

    const renderAlternatives = (alternatives: any) => {
        if (typeof alternatives === 'string' && alternatives.trim() !== "") {
            return <p className="text-base text-gray-200" dangerouslySetInnerHTML={{ __html: safeFormatString(alternatives) }} />;
        }

        if (Array.isArray(alternatives)) {
            return (
                <div className="space-y-4">
                    {alternatives.map((item, index) => (
                        <div key={index} className="text-base text-gray-200">
                            {item.player && <p className="font-semibold text-white">{item.player}</p>}
                            {item.reasoning && <p className="pl-2" dangerouslySetInnerHTML={{ __html: safeFormatString(item.reasoning) }} />}
                        </div>
                    ))}
                </div>
            );
        }

        if (typeof alternatives === 'object' && alternatives !== null && Object.keys(alternatives).length > 0) {
            return (
                <ul className="list-disc list-inside text-base text-gray-200 space-y-2">
                    {Object.entries(alternatives).map(([key, value]) => (
                        <li key={key}>
                            <strong className="capitalize font-semibold">{key.replace(/_/g, ' ')}:</strong> {typeof value === 'string' ? value : JSON.stringify(value)}
                            <span dangerouslySetInnerHTML={{ __html: safeFormatString(value, 'N/A') }} />
                        </li>
                    ))}
                </ul>
            );
        }

        return <p className="text-base text-gray-200 italic">Not Provided</p>;
    }

    return (
        <div className="text-white space-y-4">
            <div className="space-y-1">
                <h3 className="text-gray-400 text-sm font-semibold">Correct Answer:</h3>
                <p className="text-lg" dangerouslySetInnerHTML={{ __html: safeFormatString(data.correctAnswer) }} />
            </div>
            <div className="space-y-1">
                <h3 className="text-gray-400 text-sm font-semibold">Reasoning:</h3>
                <p className="text-base text-gray-200" dangerouslySetInnerHTML={{ __html: safeFormatString(data.reasoning) }} />
            </div>
            <div className="space-y-1">
                <h3 className="text-gray-400 text-sm font-semibold">Context / Alternatives:</h3>
                {/* Use the new, smarter render function here */}
                {renderAlternatives(data.alternatives)}
            </div>
        </div>
    );
};



export default AnswerState;