import { deepStrictEqual, equal } from "node:assert/strict"
import { test } from "node:test"
import { extractSerial } from "./extract"

test("2026.12 assignments from the SPEEDYBEEF7V3 dump populate Ports", () => {
	const ports = extractSerial(`
resource SERIAL_TX 1 A09
resource SERIAL_TX 2 A02
resource SERIAL_TX 3 B10
resource SERIAL_TX 4 NONE
resource SERIAL_TX 5 NONE
resource SERIAL_TX 6 C06
resource SERIAL_RX 1 A10
resource SERIAL_RX 2 A03
resource SERIAL_RX 3 B11
resource SERIAL_RX 4 A01
resource SERIAL_RX 5 NONE
resource SERIAL_RX 6 C07
set rx_uart = UART1
set gps_uart = UART6
set gps_baud = 57600
set blackbox_uart = NONE
set osd_displayport_device = MSP
set osd_uart = NONE
set vtx_type = MSP
set vtx_uart = UART2
set esc_sensor_uart = NONE
set msp_1_uart = VCP
set msp_1_baud = 115200
set msp_2_uart = NONE
set msp_3_uart = NONE
`)
	deepStrictEqual(
		ports?.map((port) => [port.identifier, port.function]),
		[
			["USB VCP", ["MSP"]],
			["UART 1", ["RX Serial"]],
			["UART 2", ["MSP", "VTX MSP"]],
			["UART 3", []],
			["UART 4", []],
			["UART 6", ["GPS"]]
		]
	)
	equal(ports?.[0].msp, 115200)
	equal(ports?.at(-1)?.gps, 57600)
})

test("shared assignments merge functions without duplicate MSP entries", () => {
	const ports = extractSerial(`set msp_2_uart = UART2
set msp_2_baud = 115200
set osd_uart = UART2
set osd_displayport_device = MSP
set vtx_uart = UART2
set vtx_type = MSP`)
	equal(ports?.length, 1)
	deepStrictEqual(ports?.[0].function, ["MSP", "VTX MSP"])
})

test("telemetry, blackbox and named ports retain their baud rates", () => {
	const ports = extractSerial(`set telemetry_1_uart = SOFT1
set telemetry_1_protocol = SMARTPORT
set telemetry_1_baud = 57600
set telemetry_2_uart = LPUART1
set telemetry_2_protocol = IBUS
set telemetry_2_baud = 115200
set blackbox_uart = UART10
set blackbox_baud = 250000
set vtx_uart = UART2
set vtx_type = SMARTAUDIO`)
	equal(ports?.find((port) => port.identifier === "Soft Serial 1")?.telemetry, 57600)
	deepStrictEqual(ports?.find((port) => port.identifier === "LPUART 1")?.function, ["iBus"])
	equal(ports?.find((port) => port.identifier === "UART 10")?.blackbox, 250000)
	deepStrictEqual(ports?.find((port) => port.identifier === "UART 2")?.function, ["VTX SmartAudio"])
})

test("legacy numeric and named serial assignments remain supported", () => {
	const ports = extractSerial(`# serial
serial 20 1 115200 57600 0 115200
serial 0 64 115200 57600 0 115200
serial UART2 131073 115200 57600 0 115200
# master`)
	deepStrictEqual(
		ports?.map((port) => [port.identifier, port.function]),
		[
			["USB VCP", ["MSP"]],
			["UART 1", ["RX Serial"]],
			["UART2", ["MSP", "VTX MSP"]]
		]
	)
})

test("missing serial configuration returns null and NONE creates no port", () => {
	equal(extractSerial("set craft_name = Test"), null)
	deepStrictEqual(extractSerial("set rx_uart = NONE\r\nset gps_uart = NONE\r\n"), [])
})
