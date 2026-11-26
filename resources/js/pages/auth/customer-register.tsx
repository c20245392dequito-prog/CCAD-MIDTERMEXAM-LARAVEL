import UnifiedAuth from './login';

export default function CustomerRegister(props: any) {
    return <UnifiedAuth {...props} initialTab="register" initialRole="customer" />;
}
