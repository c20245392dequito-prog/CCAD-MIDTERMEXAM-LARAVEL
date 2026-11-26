import UnifiedAuth from './login';

export default function ManagementLogin(props: any) {
    return <UnifiedAuth {...props} initialTab="login" initialRole="admin" />;
}
