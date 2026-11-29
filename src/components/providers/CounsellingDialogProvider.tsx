"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CounsellingDialogContextType {
    isOpen: boolean;
    guidePath: string | undefined;
    openDialog: (guidePath?: string) => void;
    closeDialog: () => void;
}

const CounsellingDialogContext = createContext<CounsellingDialogContextType | undefined>(undefined);

export function useCounsellingDialog() {
    const context = useContext(CounsellingDialogContext);
    if (!context) {
        throw new Error('useCounsellingDialog must be used within CounsellingDialogProvider');
    }
    return context;
}

export function CounsellingDialogProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [guidePath, setGuidePath] = useState<string>();

    const openDialog = (path?: string) => {
        setGuidePath(path);
        setIsOpen(true);
    };
    const closeDialog = () => {
        setIsOpen(false);
        setGuidePath(undefined);
    };

    return (
        <CounsellingDialogContext.Provider value={{ isOpen, guidePath, openDialog, closeDialog }}>
            {children}
        </CounsellingDialogContext.Provider>
    );
}
