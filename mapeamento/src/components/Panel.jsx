export default function Panel({ className = '', children }) {
    return (
        <section className={`border border-custom-line bg-custom-panel rounded-md p-7 ${className}`}>
            {children}
        </section>
    );
}
