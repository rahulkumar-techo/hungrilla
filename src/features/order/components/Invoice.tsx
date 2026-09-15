import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/themes';

import QRCode from "react-native-qrcode-svg";

export interface InvoiceItem {
    id: string;
    name: string;
    quantity: number;
    amount: number;
}

export interface InvoiceProps {
    invoice: {
        id: string;
        date: string;
        time?: string;
        orderNumber: string;
        paymentMethod: string;
        paymentStatus?: 'Paid' | 'Pending' | 'Failed';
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

const StatusBadge = ({ status = 'Paid' }: { status?: string }) => {
    const isPaid = status.toLowerCase() === 'paid';
    return (
        <View
            style={[
                styles.badge,
                { backgroundColor: isPaid ? theme.colors.primary[50] ?? theme.colors.background.secondary : theme.colors.background.secondary },
            ]}
        >
            <Text
                style={[
                    styles.badgeText,
                    { color: isPaid ? theme.colors.primary[500] : theme.colors.text.secondary },
                ]}
            >
                {status} {isPaid ? '✓' : ''}
            </Text>
        </View>
    );
};

const Invoice = memo(function Invoice({ invoice }: InvoiceProps) {
    return (
        <View style={styles.container}>
            {/* Header */}
            <Text style={styles.brand}>HUNGRILLA</Text>
            <Text style={styles.subtitle}>Tax Invoice / Payment Receipt</Text>

            <Divider />

            {/* Invoice # + status */}
            <View style={styles.headerRow}>
                <Text style={styles.invoiceNo}>#{invoice.orderNumber}</Text>
                <StatusBadge status={invoice.paymentStatus} />
            </View>
            <Text style={styles.dateTime}>
                {invoice.date}
                {invoice.time ? `  •  ${invoice.time}` : ''}
            </Text>

            <Divider />

            {/* Customer */}
            <Text style={styles.sectionTitle}>CUSTOMER</Text>
            <Text style={styles.customerName}>{invoice?.customer?.name || "Customer"}</Text>
            <Text style={styles.customerMeta}>{invoice?.customer?.phone || ""}</Text>
            <Text style={styles.customerMeta}>
                {typeof invoice?.customer?.address === "object"
                    ? (invoice.customer.address as any).addressLine || (invoice.customer.address as any).address || "Delivery Address"
                    : String(invoice?.customer?.address || "Delivery Address")}
            </Text>

            <Divider />

            {/* Items */}
            <View style={styles.tableHeader}>
                <Text style={[styles.tableHeading, styles.qty]}>QTY</Text>
                <Text style={[styles.tableHeading, styles.item]}>ITEM</Text>
                <Text style={[styles.tableHeading, styles.amount]}>PRICE</Text>
            </View>

            {(invoice.items || []).map((item, idx) => (
                <View key={item.id || `inv-item-${idx}`} style={styles.itemRow}>
                    <Text style={styles.qty}>{item.quantity ?? 1}</Text>
                    <Text style={styles.item}>{item.name || "Item"}</Text>
                    <Text style={styles.amount}>₹{Number(item.amount ?? 0).toFixed(2)}</Text>
                </View>
            ))}

            <Divider />

            {/* Totals */}
            <Row label="Subtotal" value={`₹${Number(invoice.subtotal ?? 0).toFixed(2)}`} />
            <Row label="Delivery" value={`₹${Number(invoice.deliveryCharge ?? 0).toFixed(2)}`} />
            <Row label="GST" value={`₹${Number(invoice.tax ?? 0).toFixed(2)}`} />

            <Divider />

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TOTAL</Text>
                <Text style={styles.totalValue}>₹{Number(invoice.total ?? 0).toFixed(2)}</Text>
            </View>

            <Divider />

            {/* QR */}
            <View style={styles.qrSection}>
                <QRCode
                    value={`https://hungrilla.app/invoice/${invoice.id}`}
                    size={110}
                    color={theme.colors.text.primary}
                    backgroundColor="transparent"
                />
                <Text style={styles.qrCaption}>Scan to verify this invoice</Text>
            </View>

            <Divider />

            {/* Footer */}
            <Text style={styles.footerMeta}>GSTIN: {invoice.gstin}</Text>
            <Text style={styles.footerMeta}>FSSAI: {invoice.fssai}</Text>
            <Text style={styles.poweredBy}>Powered by Hungrilla</Text>
        </View>
    );
});

export default Invoice;

const styles = StyleSheet.create({
    container: {
        marginTop:theme.spacing[2],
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
        letterSpacing: 1,
        color: theme.colors.text.primary,
    },
    subtitle: {
        marginTop: 4,
        fontSize: 13,
        fontWeight: '500',
        textAlign: 'center',
        color: theme.colors.text.secondary,
    },
    divider: {
        borderBottomWidth: 1,
        borderStyle: 'dashed',
        borderColor: theme.colors.border.medium,
        marginVertical: 16,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    invoiceNo: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    dateTime: {
        marginTop: 6,
        fontSize: 13,
        color: theme.colors.text.secondary,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 8,
        color: theme.colors.text.secondary,
    },
    customerName: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    customerMeta: {
        marginTop: 4,
        fontSize: 14,
        lineHeight: 20,
        color: theme.colors.text.secondary,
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
    tableHeader: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    tableHeading: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        color: theme.colors.text.secondary,
    },
    itemRow: {
        flexDirection: 'row',
        marginBottom: 10,
        alignItems: 'center',
    },
    qty: {
        width: 40,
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
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    totalValue: {
        fontSize: 24,
        fontWeight: '800',
        color: theme.colors.primary[500],
    },
    qrSection: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    qrCaption: {
        marginTop: 10,
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.text.secondary,
    },
    footerMeta: {
        textAlign: 'center',
        fontSize: 12,
        marginTop: 4,
        color: theme.colors.text.secondary,
    },
    poweredBy: {
        marginTop: 10,
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
});