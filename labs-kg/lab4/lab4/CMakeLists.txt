cmake_minimum_required(VERSION 3.20)
include(FetchContent)

project(vulkan-starter-app LANGUAGES C CXX)

add_executable(${PROJECT_NAME} source/main.cpp source/graphics_internal.cpp source/application.cpp)


# Удаляем старый блок set_target_properties ... LINK_FLAGS, его тут больше нет

if(LINUX)
	target_compile_options(${PROJECT_NAME} PRIVATE -Wall -Wextra -Wno-missing-field-initializers)
elseif(APPLE)
	target_compile_options(${PROJECT_NAME} PRIVATE -Wall -Wextra -Wno-missing-field-initializers)
elseif(MSVC)
	target_compile_options(${PROJECT_NAME} PRIVATE /W4 /wd4201)
	target_link_options(${PROJECT_NAME} PRIVATE /subsystem:console /entry:mainCRTStartup)
	target_compile_definitions(${PROJECT_NAME} PRIVATE -D_USE_MATH_DEFINES)
	target_compile_options(${PROJECT_NAME} PRIVATE /W4 /wd4201 /utf-8)
elseif(MINGW) # <--- ВОТ ЭТА ВЕТКА ВЕРНУЛАСЬ
	target_compile_options(${PROJECT_NAME} PRIVATE -Wall -Wextra -Wno-missing-field-initializers)
	target_link_options(${PROJECT_NAME} PRIVATE -mconsole)
else()
	message(FATAL_ERROR "${CMAKE_SYSTEM_NAME} is not supported")
endif()

set_target_properties(${PROJECT_NAME} PROPERTIES CXX_STANDARD_REQUIRED TRUE CXX_STANDARD 20)

FetchContent_Declare(
	glfw
	URL https://github.com/glfw/glfw/archive/refs/tags/3.5.1.zip
)

FetchContent_Declare(
	vk-bootstrap
	URL https://github.com/charles-lunarg/vk-bootstrap/archive/refs/tags/v1.4.321.zip
)

FetchContent_Declare(
	VulkanMemoryAllocator
	URL https://github.com/GPUOpen-LibrariesAndSDKs/VulkanMemoryAllocator/archive/refs/tags/v3.4.0.zip
)

FetchContent_Declare(
	imgui
	URL https://github.com/ocornut/imgui/archive/refs/tags/v1.92.9.zip
)

FetchContent_Declare(
	glm
	URL https://github.com/g-truc/glm/archive/refs/tags/1.0.1.zip
)


find_package(Vulkan REQUIRED)

set(GLFW_LIBRARY_TYPE STATIC)
set(GLFW_BUILD_EXAMPLES OFF)
set(GLFW_BUILD_TESTS OFF)
set(GLFW_BUILD_DOCS OFF)

FetchContent_MakeAvailable(
	glfw
	vk-bootstrap
	VulkanMemoryAllocator
	imgui
	glm
)

target_link_libraries(${PROJECT_NAME} PRIVATE
	glfw
	Vulkan::Vulkan
	vk-bootstrap::vk-bootstrap
	GPUOpen::VulkanMemoryAllocator
	glm
)

target_include_directories(${PROJECT_NAME} PRIVATE
	${imgui_SOURCE_DIR}
	${imgui_SOURCE_DIR}/backends
	${CMAKE_SOURCE_DIR}  # <--- Исправлено
)

target_sources(${PROJECT_NAME} PRIVATE
	${imgui_SOURCE_DIR}/backends/imgui_impl_glfw.cpp
	${imgui_SOURCE_DIR}/backends/imgui_impl_vulkan.cpp
	${imgui_SOURCE_DIR}/imgui.cpp
	${imgui_SOURCE_DIR}/imgui_draw.cpp
	${imgui_SOURCE_DIR}/imgui_tables.cpp
	${imgui_SOURCE_DIR}/imgui_widgets.cpp
	${imgui_SOURCE_DIR}/imgui_demo.cpp
)

# Compile shaders
set(GLSLC_PATH "C:/VulkanSDK/1.4.321.1/Bin/glslc.exe")

macro(compile_shader SHADER_FILE)
    set(SHADER_SOURCE ${CMAKE_SOURCE_DIR}/shaders/${SHADER_FILE})
    set(SHADER_BINARY ${SHADER_FILE}.spv)
    set(SHADER_BINARY_PATH ${CMAKE_SOURCE_DIR}/shaders/${SHADER_BINARY})

    add_custom_command(
        OUTPUT ${SHADER_BINARY_PATH}
        COMMAND ${GLSLC_PATH} ${SHADER_SOURCE} -o ${SHADER_BINARY_PATH}
        DEPENDS ${SHADER_SOURCE}
        COMMENT "Compiling ${SHADER_FILE} shader"
    )

    list(APPEND _SHADER_BINARIES ${SHADER_BINARY_PATH})
endmacro()

compile_shader(shader.vert)
compile_shader(shader.frag)
compile_shader(shadow.vert)

add_custom_target(shaders DEPENDS ${_SHADER_BINARIES})
add_dependencies(${PROJECT_NAME} shaders)