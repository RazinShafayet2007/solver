import React from "react";

import { useOS } from "../../hooks/useOS";



interface KeyDisplayProps {

    children: React.ReactNode

}



const KeyDisplay: React.FC<KeyDisplayProps> = ({ children }) => {

    const { isMac } = useOS();

    const className = isMac ? "kbd-mac" : "kbd-win";



    return <span className={className}>{children}</span>;

};



export default KeyDisplay;

