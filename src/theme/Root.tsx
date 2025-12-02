import React from 'react';
import AutoProgressTracker from '@site/src/components/AutoProgressTracker';
import GoogleTranslate from '@site/src/components/GoogleTranslate';

// The Root component wraps the entire app and runs on every page
export default function Root({ children }) {
    return (
        <>
            <GoogleTranslate />
            <AutoProgressTracker />
            {children}
        </>
    );
}
