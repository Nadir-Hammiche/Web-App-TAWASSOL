// src/components/CustomArrow.js  
import React from 'react';  

const CustomArrow = ({ className, style, onClick, direction }) => {  
    return (  
        <div   
            className={className}   
            style={{   
                ...style,  
                background: 'rgba(0, 0, 0, 0.6)', // Fond un peu plus sombre  
                borderRadius: '100%',   
                zIndex: 1,  
                width: '65px', // Augmentez la largeur  
                height: '90px', // Augmentez la hauteur  
                display: 'flex',  
                justifyContent: 'center',  
                alignItems: 'center',  
                cursor: 'pointer', // Changer le curseur pour indiquer que c'est cliquable  
            }}   
            onClick={onClick}  
        >  
            <span style={{ color: 'white', fontSize: '30px' }}>  
                {direction === 'left' ? '' : ''}  
            </span>  
        </div>  
    );  
};  

export default CustomArrow;