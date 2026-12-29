import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { StorageKeys, StorageService, StorageType } from '../StorageService';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [FormsModule, MatSnackBarModule],
    templateUrl: './app-settings.component.html',
    styleUrl: './app-settings.component.css'
})
export class AppSettingsComponent {
    private storage = StorageService.getInstance(StorageType.Local);

    localServerAddress : string = this.storage.get<string>(StorageKeys.LOCAL_ENFORCE_SERVER_ADDRESS) || '';
    localServerAddressError : string = '';

    constructor(private snackBar : MatSnackBar) {}

    saveLocalServerAddress() {
        this.localServerAddressError = '';
        let address : string | null = this.localServerAddress.trim();

        if(address) {
            address = this.normalizeAddress(address);
            if(!address) {
                this.localServerAddressError = 'Please enter a valid address, eg. http://localhost:8080';
                return;
            }
            this.storage.set(StorageKeys.LOCAL_ENFORCE_SERVER_ADDRESS, address);
        } else {
            this.storage.remove(StorageKeys.LOCAL_ENFORCE_SERVER_ADDRESS);
        }

        this.localServerAddress = address;
        this.snackBar.open(address ? 'Settings saved' : 'Local server address cleared', 'Close', {
            duration: 2000,
            verticalPosition : 'top'
        });
    }

    //localhost:8080/ => http://localhost:8080 , returns null if the address is not valid
    private normalizeAddress(address : string) : string | null {
        try {
            let url = new URL(address.includes('://') ? address : 'http://' + address);
            if(url.protocol != 'http:' && url.protocol != 'https:') return null;
            if(!/^([\w.-]+|\[[\da-f:.]+\])$/i.test(url.hostname)) return null; //browser accepts spaces etc in host and encodes them
            return (url.origin + url.pathname).replace(/\/+$/, '');
        } catch(err) {
            return null;
        }
    }
}
