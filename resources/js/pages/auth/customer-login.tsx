import UnifiedAuth from './login';

export default function CustomerLogin(props: any) {
    return <UnifiedAuth {...props} initialTab="login" initialRole="customer" />;
}
