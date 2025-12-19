import AppLogoIcon from './app-logo-icon';
import logo from '../../../public/images/Bajaj_Mukand.png';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square h-30 w-30 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                {/* <AppLogoIcon className="size-5 fill-current text-white dark:text-black" /> */}
                <img className='fill-current' src={logo} alt="App Logo" />
            </div>
            {/* <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">Bajaj Mukand</span>
            </div> */}
        </>
    );
}
