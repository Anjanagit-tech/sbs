"use client";

import React, { useEffect, useState } from "react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogAction,
    AlertDialogCancel,
} from "@/lib/ui/alert-dialog";

interface SessionTimeoutPromptProps {
    isOpen: boolean;
    onContinue: () => void;
    onLogout: () => void;
}

export function SessionTimeoutPrompt({
    isOpen,
    onContinue,
    onLogout,
}: SessionTimeoutPromptProps) {
    const [countdown, setCountdown] = useState(60); // 60 seconds countdown once prompt appears

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isOpen && countdown > 0) {
            timer = setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
        } else if (isOpen && countdown === 0) {
            onLogout();
        }

        return () => {
            if (timer) clearInterval(timer);
        };
    }, [isOpen, countdown, onLogout]);

    // Reset countdown if modal closes or reopens
    useEffect(() => {
        if (isOpen) {
            setCountdown(60);
        }
    }, [isOpen]);

    return (
        <AlertDialog open={isOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Session Timeout Warning</AlertDialogTitle>
                    <AlertDialogDescription>
                        Your session is about to expire due to inactivity. You will be automatically logged out in{" "}
                        <span className="font-bold text-destructive">{countdown}</span> seconds.
                        Would you like to continue your session?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onLogout}>Logout</AlertDialogCancel>
                    <AlertDialogAction onClick={onContinue}>Continue Session</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
