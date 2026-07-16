import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/themes';

export interface InvoiceItem {
    id: string;
    name: string;
    quantity: number;
    amount: number;
}

export interface InvoiceProps {
    invoice: {
        date: string;
        orderNumber: string;
        paymentMethod: string;
        customer: {
            name: string;
            phone: string;
            address: string;
        };
        items: InvoiceItem[];
        subtotal: number;
        deliveryCharge: number;
        tax: number;
        total: number;
        fssai: string;
        gstin: string;
    };
}

const Divider = () => <View style={styles.divider} />;

const Row = ({
    label,
    value,
    bold = false,
}: {
    label: string;
    value: string;
    bold?: boolean;
}) => (
    <View style={styles.row}>
        <Text style={[styles.label, bold && styles.bold]}>{label}</Text>
        <Text style={[styles.value, bold && styles.bold]}>{value}</Text>
    </View>
);

const Invoice = ({ invoice }: InvoiceProps) => {
    return (
        <View style={styles.container}>
            <Text style={styles.brand}>HUNGRILLA</Text>
            <Text style={styles.title}>ORDER INVOICE</Text>

            <Divider />

            <Row label="Date" value={invoice.date} />
            <Row label="Order No" value={invoice.orderNumber} />
            <Row label="Payment" value={invoice.paymentMethod} />

            <Divider />

            <Text style={styles.sectionTitle}>CUSTOMER DETAILS</Text>

            <Row label="Name" value={invoice.customer.name} />
            <Row label="Phone" value={invoice.customer.phone} />

            <View style={styles.addressContainer}>
                <Text style={styles.label}>Address</Text>
                <Text style={styles.address}>{invoice.customer.address}</Text>
            </View>

            <Divider />

            <View style={styles.tableHeader}>
                <Text style={[styles.tableHeading, styles.qty]}>QTY</Text>
                <Text style={[styles.tableHeading, styles.item]}>ITEM</Text>
                <Text style={[styles.tableHeading, styles.amount]}>AMT</Text>
            </View>

            {invoice.items.map(item => (
                <View key={item.id} style={styles.itemRow}>
                    <Text style={styles.qty}>{item.quantity}x</Text>
                    <Text style={styles.item}>{item.name}</Text>
                    <Text style={styles.amount}>₹{item.amount}</Text>
                </View>
            ))}

            <Divider />

            <Row label="Subtotal" value={`₹${invoice.subtotal}`} />
            <Row label="Delivery Charge" value={`₹${invoice.deliveryCharge}`} />
            <Row label="Taxes & Fees" value={`₹${invoice.tax}`} />

            <Divider />

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TOTAL</Text>
                <Text style={styles.totalValue}>₹{invoice.total}</Text>
            </View>

            <Divider />

            <Text style={styles.footer}>
                THANK YOU FOR ORDERING WITH HUNGRILLA!
            </Text>

            <Text style={styles.footerMeta}>FSSAI: {invoice.fssai}</Text>
            <Text style={styles.footerMeta}>GSTIN: {invoice.gstin}</Text>
        </View>
    );
};

export default Invoice;

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background.primary,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: theme.colors.border.focus,
    },
    brand: {
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
        color: theme.colors.text.primary,
    },
    title: {
        marginTop: 4,
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        color: theme.colors.text.primary,
    },
    divider: {
        borderBottomWidth: 1,
        borderStyle: 'dashed',
        borderColor: theme.colors.border.medium,
        marginVertical: 16,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 12,
        color: theme.colors.text.primary,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    label: {
        flex: 1,
        fontSize: 14,
        color: theme.colors.text.secondary,
    },
    value: {
        flex: 1,
        fontSize: 14,
        textAlign: 'right',
        color: theme.colors.text.primary,
    },
    bold: {
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    addressContainer: {
        marginTop: 4,
    },
    address: {
        marginTop: 6,
        fontSize: 14,
        lineHeight: 20,
        color: theme.colors.text.primary,
    },
    tableHeader: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    tableHeading: {
        fontSize: 13,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    itemRow: {
        flexDirection: 'row',
        marginBottom: 8,
        alignItems: 'center',
    },
    qty: {
        width: 50,
        fontSize: 14,
        color: theme.colors.text.primary,
    },
    item: {
        flex: 1,
        fontSize: 14,
        color: theme.colors.text.primary,
    },
    amount: {
        width: 70,
        textAlign: 'right',
        fontSize: 14,
        color: theme.colors.text.primary,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    totalValue: {
        fontSize: 24,
        fontWeight: '800',
        color: theme.colors.primary[500],
    },
    footer: {
        marginTop: 8,
        textAlign: 'center',
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.text.primary,
    },
    footerMeta: {
        marginTop: 6,
        textAlign: 'center',
        fontSize: 12,
        color: theme.colors.text.secondary,
    },
});