<script lang="ts">
	import { Accordion } from "@skeletonlabs/skeleton-svelte"

	interface Props {
		status?: Record<string, string | number | boolean | null> | null
		serial?:
			| {
					identifier: string
					function: string[]
					msp: number
					gps: number
					telemetry: number
					blackbox: number
					customText?: number
			  }[]
			| []
	}

	let { serial = [], status = null }: Props = $props()
	let view = $state<"table" | "cards">("table")
	const views = [
		{ value: "table", label: "Table" },
		{ value: "cards", label: "Cards" }
	] as const
	const sensorTypes = [
		{ key: "GYRO", label: "Gyroscope" },
		{ key: "ACC", label: "Accelerometer" },
		{ key: "BARO", label: "Barometer" },
		{ key: "MAG", label: "Magnetometer" }
	]
	let sensors = $derived(
		sensorTypes
			.map((sensor) => ({ ...sensor, value: status?.[sensor.key] }))
			.filter(
				(sensor) =>
					typeof sensor.value === "string" && !/^(NONE|NOT DETECTED|UNKNOWN)$/i.test(sensor.value)
			)
	)

	function baudRate(port: NonNullable<Props["serial"]>[number], fn: string) {
		if (fn === "MSP") return port.msp
		if (fn === "GPS") return port.gps
		if (fn === "Blackbox") return port.blackbox
		if (fn === "OSD Custom Text") return port.customText ?? 0
		if (telemetryNames.includes(fn)) return port.telemetry
		return 0
	}

	const msp = ["MSP"]
	const rx = ["RX Serial"]
	const telemetryNames = ["FrSky Hub", "HoTT", "LTM", "SmartPort", "MAVLink", "iBus"]
	const sensorNames = ["GPS", "ESC Sensor"]
	const peripheralNames = [
		"Lidar TF",
		"Blackbox",
		"VTX SmartAudio",
		"VTX Tramp",
		"FrSky OSD",
		"VTX MSP",
		"Gimbal",
		"OSD Custom Text"
	]
</script>

<div class="relative">
	<div
		role="group"
		aria-label="Ports view"
		class="absolute right-12 top-6 z-10 inline-flex gap-1 rounded-base preset-tonal-secondary p-1"
	>
		{#each views as option (option.value)}
			<button
				type="button"
				class="btn btn-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 {view ===
				option.value
					? 'preset-filled-primary-500'
					: 'hover:preset-tonal-primary'}"
				aria-pressed={view === option.value}
				onclick={() => (view = option.value)}
			>
				{option.label}
			</button>
		{/each}
	</div>
	<Accordion collapsible>
		<Accordion.Item
			classes="card preset-tonal-secondary"
			controlHover="hover:bg-primary-500/20"
			contentClasses="pr-36"
			value="ports"
		>
			{#snippet control()}
				<header class="h2 font-bold mb-4 mt-3">Ports</header>
			{/snippet}
			{#snippet panel()}
				<div>
					<section class="p-4 text-lg">
						{#if view === "cards"}
							<h3 class="h4 font-bold mb-3">Serial ports</h3>
							<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
								{#each serial as port, i (i)}
									<div class="card preset-tonal-secondary p-4 min-w-0">
										<h4 class="text-primary-500 font-bold text-base mb-3">{port.identifier}</h4>
										<ul class="space-y-2 text-sm">
											{#each port.function as fn (fn)}
												{@const baud = baudRate(port, fn)}
												<li class="flex flex-wrap items-center gap-2">
													<span class="badge preset-tonal-primary"
														>{fn === "RX Serial" ? "Serial Receiver" : fn}</span
													>
													{#if baud > 0}<span class="text-neutral-400">{baud} baud</span>{/if}
												</li>
											{:else}
												<li class="text-neutral-400">Unassigned</li>
											{/each}
										</ul>
									</div>
								{/each}
							</div>
							{#if sensors.length > 0}
								<h3 class="h4 font-bold mt-6 mb-3">Sensors</h3>
								<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
									{#each sensors as sensor (sensor.key)}
										<div class="card preset-tonal-secondary p-4 min-w-0">
											<h4 class="text-primary-500 font-bold text-base mb-3">{sensor.label}</h4>
											<p class="text-sm break-words">{sensor.value}</p>
										</div>
									{/each}
								</div>
							{/if}
						{:else}
							<div
								class="grid grid-cols-6 row-auto justify-items-center gap-y-2 text-sm md:text-base"
							>
								<div class="font-bold col-span-2 md:col-span-1 text-xs md:text-base">
									Identifier
								</div>
								<div class="font-bold col-span-2 md:col-span-1 text-xs md:text-base">
									Configuration/MSP
								</div>
								<div class="font-bold col-span-2 md:col-span-1 text-xs md:text-base">Serial RX</div>
								<div class="font-bold col-span-2 md:col-span-1 text-xs md:text-base">
									Telemetry Output
								</div>
								<div class="font-bold col-span-2 md:col-span-1 text-xs md:text-base">
									Sensor Input
								</div>
								<div class="font-bold col-span-2 md:col-span-1 text-xs md:text-base">
									Peripherals
								</div>

								<div class="col-span-full bg-surface-500 h-0.5 w-full my-2"></div>

								{#each serial as port, i (i)}
									<div class="col-span-2 md:col-span-1 font-bold text-primary-500">
										{port.identifier}
									</div>
									<div class="col-span-2 md:col-span-1">
										{#if msp.some((msp) => port.function.includes(msp))}
											<div class="bg-primary-500 w-14 h-6 rounded-full relative">
												<div
													class="bg-white w-5 aspect-square rounded-full absolute top-0.5 right-0.5"
												></div>
											</div>
										{:else}
											<div class="bg-surface-500 w-14 h-6 rounded-full relative">
												<div
													class="bg-white w-5 aspect-square rounded-full absolute top-0.5 left-0.5"
												></div>
											</div>
										{/if}
									</div>
									<div class="col-span-2 md:col-span-1">
										{#if rx.some((rx) => port.function.includes(rx))}
											<div class="bg-primary-500 w-14 h-6 rounded-full relative">
												<div
													class="bg-white w-5 aspect-square rounded-full absolute top-0.5 right-0.5"
												></div>
											</div>
										{:else}
											<div class="bg-surface-500 w-14 h-6 rounded-full relative">
												<div
													class="bg-white w-5 aspect-square rounded-full absolute top-0.5 left-0.5"
												></div>
											</div>
										{/if}
									</div>
									<div class="col-span-2 md:col-span-1">
										{#if telemetryNames.some((telemetry) => port.function.includes(telemetry))}
											<div>
												<!-- only shows functions included in names array -->
												{Array.isArray(port.function)
													? port.function.filter((peripheral) =>
															telemetryNames.includes(peripheral)
														)
													: []}
												<span class="text-surface-400">
													{port.telemetry === 0 ? "Auto" : port.telemetry}
												</span>
											</div>
										{:else}
											<div class="text-surface-300">
												Disabled <span class="text-surface-400"
													>{port.telemetry === 0 ? "Auto" : port.telemetry}</span
												>
											</div>
										{/if}
									</div>
									<div class="col-span-2 md:col-span-1">
										{#if sensorNames.some((sensor) => port.function.includes(sensor))}
											<div>
												{Array.isArray(port.function)
													? port.function.filter((peripheral) => sensorNames.includes(peripheral))
													: []}
												<!-- if the function is "GPS", show gps value instead of telemetry value -->
												<span class="text-surface-400">
													{port.function.includes("GPS")
														? port.gps
														: port.telemetry === 0
															? "Auto"
															: port.telemetry}
												</span>
											</div>
										{:else}
											<div class="text-surface-300">
												Disabled <span class="text-surface-400"
													>{port.telemetry === 0 ? "Auto" : port.telemetry}</span
												>
											</div>
										{/if}
									</div>
									<div class="col-span-2 md:col-span-1">
										{#if peripheralNames.some((peripheral) => port.function.includes(peripheral))}
											{@const peripheralBaud = port.function.includes("OSD Custom Text")
												? (port.customText ?? 0)
												: port.telemetry}
											<div>
												{Array.isArray(port.function)
													? port.function.filter((peripheral) =>
															peripheralNames.includes(peripheral)
														)
													: []}
												<span class="text-surface-400">
													{peripheralBaud === 0 ? "Auto" : peripheralBaud}
												</span>
											</div>
										{:else}
											<div class="text-surface-300">
												Disabled <span class="text-surface-400"
													>{port.telemetry === 0 ? "Auto" : port.telemetry}</span
												>
											</div>
										{/if}
									</div>
									<div class="block md:hidden col-span-full bg-surface-500 h-0.5 w-full my-2"></div>
								{/each}
							</div>
						{/if}
					</section>
				</div>
			{/snippet}
		</Accordion.Item>
	</Accordion>
</div>
