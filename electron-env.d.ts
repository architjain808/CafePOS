/// <reference types="vite/client" />
/// <reference types="electron" />

interface ElectronAPI {
    saveData: (key: string, data: any) => Promise<boolean>;
    loadData: (key: string) => Promise<any>;
    print: () => void;
}

interface Window {
    electronAPI?: ElectronAPI;
}
