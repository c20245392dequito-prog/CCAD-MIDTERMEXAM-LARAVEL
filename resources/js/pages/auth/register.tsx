import UnifiedAuth from './login';

export default function Register(props: any) {
    return <UnifiedAuth {...props} initialTab="register" initialRole={props?.initialRole || 'customer'} />;
}
